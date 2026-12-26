import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const MIME_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.aif': 'audio/aiff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

function serveMediaInDev(): Plugin {
  const mediaRoot = path.resolve(__dirname, 'media')
  const prefixes = ['/music/', '/mymusic/', '/videos/']

  return {
    name: 'serve-media-in-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url?.split('?')[0] ?? ''
        if (!prefixes.some((p) => rawUrl.startsWith(p))) {
          return next()
        }

        let decoded: string
        try {
          decoded = decodeURIComponent(rawUrl)
        } catch {
          res.writeHead(400)
          res.end('Bad Request')
          return
        }
        const filePath = path.resolve(mediaRoot, '.' + decoded)
        if (
          !filePath.startsWith(mediaRoot + path.sep) ||
          !fs.existsSync(filePath)
        ) {
          return next()
        }

        const stat = fs.statSync(filePath)
        if (!stat.isFile()) return next()

        const ext = path.extname(filePath).toLowerCase()
        const contentType = MIME_TYPES[ext] ?? 'application/octet-stream'
        const range = req.headers.range

        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
          if (!match) {
            res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` })
            res.end()
            return
          }
          const start = match[1] ? parseInt(match[1], 10) : 0
          const end = match[2] ? parseInt(match[2], 10) : stat.size - 1
          if (
            Number.isNaN(start) ||
            Number.isNaN(end) ||
            start < 0 ||
            end >= stat.size ||
            start > end
          ) {
            res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` })
            res.end()
            return
          }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': contentType,
          })
          fs.createReadStream(filePath, { start, end }).pipe(res)
        } else {
          res.writeHead(200, {
            'Accept-Ranges': 'bytes',
            'Content-Length': stat.size,
            'Content-Type': contentType,
          })
          fs.createReadStream(filePath).pipe(res)
        }
      })
    },
  }
}

function optimizeCriticalPath(): Plugin {
  return {
    name: 'optimize-critical-path',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html

        let fontHref = ''
        let homeBgHref = ''
        let interestsBgHref = ''
        let influenceBgHref = ''
        let posterHomeHref = ''
        let posterInterestsHref = ''
        let posterInfluenceHref = ''
        let posterDefaultHref = ''

        for (const fileName of Object.keys(bundle)) {
          if (/^assets\/comic-sans-ms-.*\.woff2$/.test(fileName)) {
            fontHref = `/${fileName}`
          } else if (
            /^assets\/background_main_original-.*\.webp$/.test(fileName)
          ) {
            homeBgHref = `/${fileName}`
          } else if (
            /^assets\/background_interests-.*\.webp$/.test(fileName)
          ) {
            interestsBgHref = `/${fileName}`
          } else if (
            /^assets\/fuckassbackgroundimage-.*\.webp$/.test(fileName)
          ) {
            influenceBgHref = `/${fileName}`
          } else if (/^assets\/poster_home-.*\.webp$/.test(fileName)) {
            posterHomeHref = `/${fileName}`
          } else if (/^assets\/poster_interests-.*\.webp$/.test(fileName)) {
            posterInterestsHref = `/${fileName}`
          } else if (/^assets\/poster_influence-.*\.webp$/.test(fileName)) {
            posterInfluenceHref = `/${fileName}`
          } else if (/^assets\/poster_default-.*\.webp$/.test(fileName)) {
            posterDefaultHref = `/${fileName}`
          }
        }

        const headInjects: string[] = []
        if (fontHref) {
          headInjects.push(
            `    <link rel="preload" as="font" type="font/woff2" href="${fontHref}" crossorigin>`
          )
        }

        // Route-aware preload: loads ONLY 1 popup hero background + 1 frame-0 video poster
        // for the active route (plus desktop-only Spotify cover preconnect)
        const mapJson = JSON.stringify({
          bg: {
            home: homeBgHref,
            int: interestsBgHref,
            inf: influenceBgHref,
          },
          poster: {
            home: posterHomeHref,
            int: posterInterestsHref,
            inf: posterInfluenceHref,
            def: posterDefaultHref,
          },
        })
        headInjects.push(
          `    <script>(function(){var m=${mapJson},p=location.pathname,bg=p==='/'?m.bg.home:p.indexOf('/interests')===0||p.indexOf('/pictures')===0?m.bg.int:p.indexOf('/influence')===0?m.bg.inf:'',po=p==='/'?m.poster.home:p.indexOf('/interests')===0?m.poster.int:p.indexOf('/influence')===0?m.poster.inf:m.poster.def;function add(u){if(!u)return;var l=document.createElement('link');l.rel='preload';l.as='image';l.href=u;l.setAttribute('fetchpriority','high');document.head.appendChild(l);}add(bg);add(po);if(matchMedia('(min-width:769px)').matches){var c=document.createElement('link');c.rel='preconnect';c.href='https://mosaic.scdn.co';document.head.appendChild(c);}})();</script>`
        )

        let out = html
        if (headInjects.length > 0) {
          out = out.replace('</head>', `${headInjects.join('\n')}\n  </head>`)
        }

        // Inline critical stylesheet and cleanly remove it from Rollup/Vite chunk viteMetadata.importedCss
        // BEFORE vite:build-import-analysis builds __vite__mapDeps (zero regex patching, zero stale CSS fetches)
        out = out.replace(
          /<link\s+rel="stylesheet"[^>]*href="\/(assets\/index-[^"]+\.css)"[^>]*>/g,
          (fullMatch, cssFile: string) => {
            const asset = bundle[cssFile]
            if (
              asset &&
              asset.type === 'asset' &&
              typeof asset.source === 'string'
            ) {
              delete bundle[cssFile]
              for (const item of Object.values(bundle)) {
                if (item.type === 'chunk') {
                  const meta = (
                    item as { viteMetadata?: { importedCss?: Set<string> } }
                  ).viteMetadata
                  meta?.importedCss?.delete(cssFile)
                }
              }
              return `<style>${asset.source}</style>`
            }
            return fullMatch
          }
        )

        return out
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), serveMediaInDev(), optimizeCriticalPath()],
  server: {
    proxy: {
      '/get_messages.php': 'https://kvvz.xyz',
      '/save_message.php': 'https://kvvz.xyz',
      '/get_last_timestamp.php': 'https://kvvz.xyz',
      '/currently-playing': 'http://127.0.0.1:3000',
      '/ws/currently-playing': {
        target: 'ws://127.0.0.1:3000',
        ws: true,
      },
      '/ws/chat': {
        target: 'ws://127.0.0.1:3001',
        ws: true,
      },
    },
  },
  base: '/',
})
