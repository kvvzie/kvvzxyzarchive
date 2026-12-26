import type { PageVariant } from '../types/variant'

export interface PageMeta {
  title: string
  description: string
  canonicalPath: string
}

const DEFAULT_DESCRIPTION =
  "kvvzie's corner of the internet. retro desktop hosted on a raspberry pi 5 with old consoles, beats, pictures, live chat and whatever i'm listening to."

export function getPageVariant(pathname: string): PageVariant {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/interests')) return 'interests'
  if (pathname.startsWith('/influence')) return 'influence'
  if (pathname.startsWith('/pictures')) return 'pictures'
  if (pathname.startsWith('/donations')) return 'donations'
  if (pathname.startsWith('/cds')) return 'cds'
  return 'default'
}

export function getPageMeta(variant: PageVariant): PageMeta {
  switch (variant) {
    case 'home':
      return {
        title: 'home | kvvz.xyz',
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '/',
      }
    case 'interests':
      return {
        title: 'interests | kvvz.xyz',
        description:
          'old consoles (ds lite, wii), a pc built inside a microwave, and beats + cover art made as sillygwrl.',
        canonicalPath: '/interests/',
      }
    case 'influence':
      return {
        title: 'influence | kvvz.xyz',
        description:
          'indie websites, neocities pages and people whose stuff inspired kvvz.xyz.',
        canonicalPath: '/influence/',
      }
    case 'pictures':
      return {
        title: 'pictures | kvvz.xyz',
        description: 'old photos of friends, selfies and cats.',
        canonicalPath: '/pictures/',
      }
    case 'donations':
      return {
        title: 'donations | kvvz.xyz',
        description: 'the kvvz.xyz robux donation leaderboard.',
        canonicalPath: '/donations/',
      }
    case 'cds':
      return {
        title: 'fight club | kvvz.xyz',
        description: 'first rule of fight club, we dont talk about fight club.',
        canonicalPath: '/cds/',
      }
    default:
      return {
        title: 'kvvz.xyz',
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '/',
      }
  }
}

export function getPageTitle(variant: PageVariant): string {
  return getPageMeta(variant).title
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector)
  if (el) el.content = content
}

export function applyPageMeta(variant: PageVariant): void {
  const { title, description, canonicalPath } = getPageMeta(variant)
  const canonicalUrl = `https://kvvz.xyz${canonicalPath}`

  document.title = title
  setMetaContent('meta[name="description"]', description)
  setMetaContent('meta[property="og:title"]', title)
  setMetaContent('meta[property="og:description"]', description)
  setMetaContent('meta[property="og:url"]', canonicalUrl)
  setMetaContent('meta[name="twitter:title"]', title)
  setMetaContent('meta[name="twitter:description"]', description)

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (canonical) canonical.href = canonicalUrl
}
