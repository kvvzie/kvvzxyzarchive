import { useEffect, useRef, useState } from 'react'
import Popup from '../Popup/Popup'
import { bringPopupToFront } from '../Popup/popupHelpers'
import { isMobileViewport } from '../../lib/mobile'
import { playSound } from '../../lib/sounds'
import Critical from '../../assets/images/icons/Critical/Critical_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'

import './adPopup.css'

const AD_INTERVAL_MS = 10000
const ADS_ENABLED = true

type AdKind = 'gif' | 'sleep-journal'

type AdDef = {
  title: string
  src: () => Promise<{ default: string }>
  width: number
  height: number
  link?: string
  kind?: AdKind
}

type Ad = {
  id: number
  defIndex: number
  kind: AdKind
  title: string
  banner: string
  width: number
  height: number
  x: string
  y: string
  link?: string
}

const AD_DEFS: AdDef[] = [
  {
    title: '𝔰𝔦𝔪𝔭𝔩𝔢 𝔰𝔩𝔢𝔢𝔭 𝔧𝔬𝔲𝔯𝔫𝔞𝔩 - FREE APK',
    src: () => import('../../assets/images/sleep-journal-icon/sleep-journal-icon.webp'),
    width: 380,
    height: 186,
    link: 'https://simple-sleep-journal.kvvz.xyz/',
    kind: 'sleep-journal',
  },
  {
    title: 'FREE WII',
    src: () => import('../../assets/images/wii.gif'),
    width: 250,
    height: 100,
    link: 'https://wii.hacks.guide/',
  },
  {
    title: 'FREE MONEY CASINO',
    src: () => import('../../assets/images/casino1.gif'),
    width: 300,
    height: 75,
    link: 'https://www.newgrounds.com/portal/view/894695',
  },
  {
    title: 'BIG WINNN',
    src: () => import('../../assets/images/casino2.gif'),
    width: 175,
    height: 320,
    link: 'https://www.newgrounds.com/portal/view/894695',
  },
  {
    title: 'NICE ONE',
    src: () => import('../../assets/images/jenna.gif'),
    width: 300,
    height: 200,
  },
  {
    title: 'WHAT DOES IT EVEN MEANS',
    src: () => import('../../assets/images/matt.gif'),
    width: 400,
    height: 300,
  },
  {
    title: 'hoot hoot motherfucker',
    src: () => import('../../assets/images/hoot.gif'),
    width: 300,
    height: 250,
    link: 'https://www.hooters.com/',
  },
  {
    title: 'UR THE BEST!',
    src: () => import('../../assets/images/medal.gif'),
    width: 250,
    height: 250,
  },
  {
    title: 'el padro el coño',
    src: () => import('../../assets/images/padro.gif'),
    width: 300,
    height: 100,
  },
  {
    title: 'sign my guest book ⇆',
    src: () => import('../../assets/images/guest.gif'),
    width: 200,
    height: 100,
  },
  {
    title: 'HOT DADDIES IN YOUR AREA',
    src: () => import('../../assets/images/escorts.gif'),
    width: 300,
    height: 100,
    link: 'https://truthsocial.com/@realDonaldTrump',
  },
  {
    title: 'heil virus',
    src: () => import('../../assets/images/virus2.gif'),
    width: 300,
    height: 300,
  },
  {
    title: 'FREE WEED',
    src: () => import('../../assets/images/weed.gif'),
    width: 250,
    height: 100,
    link: 'https://legalizecannabisnow.neocities.org/',
  },
  {
    title: 'TRUST JESUS',
    src: () => import('../../assets/images/jesus.gif'),
    width: 170,
    height: 120,
    link: 'https://www.biblegateway.com/',
  },
  {
    title: 'ADULT GAY SITE',
    src: () => import('../../assets/images/adultgay.gif'),
    width: 250,
    height: 200,
    link: 'https://truthsocial.com/@realDonaldTrump',
  },
  {
    title: 'is ur site safe?',
    src: () => import('../../assets/images/safesite.gif'),
    width: 250,
    height: 100,
  },
  {
    title: 'scawwy (´･ω･`)?',
    src: () => import('../../assets/images/percaution.gif'),
    width: 300,
    height: 300,
    link: 'https://thehiddenwiki.org/',
  },
  {
    title: 'EVERYONE HIDE',
    src: () => import('../../assets/images/tnt.gif'),
    width: 300,
    height: 200,
    link: 'https://en.wikipedia.org/wiki/Kunduz_hospital_airstrike',
  },
  {
    title: 'i BiT3 (p≧w≦q)',
    src: () => import('../../assets/images/i bite.gif'),
    width: 200,
    height: 125,
    link: 'https://www.youtube.com/watch?v=451XC5PigRY',
  },
  {
    title: 'FREE ANTIVIRUS',
    src: () => import('../../assets/images/antivirus.gif'),
    width: 300,
    height: 105,
    link: 'https://apps.microsoft.com/detail/9p6pmztm93lr?hl=en-US&gl=en',
  },
  {
    title: 'DOWNLOADING...',
    src: () => import('../../assets/images/virusdownload.gif'),
    width: 300,
    height: 225,
    link: 'https://www.avast.com/en-us/index#pc',
  },
  {
    title: '𝓋𝒾𝓇𝓊𝓈',
    src: () => import('../../assets/images/virus.gif'),
    width: 200,
    height: 125,
    link: 'https://steamunlocked.org/',
  },
  {
    title: 'fix ur pc',
    src: () => import('../../assets/images/pcmechanic.gif'),
    width: 200,
    height: 125,
  },
  {
    title: '𝕝𝕚𝕫𝕒𝕣𝕕 𝕤𝕠𝕦𝕟𝕕𝕤',
    src: () => import('../../assets/images/lizard.gif'),
    width: 200,
    height: 225,
  },
  {
    title: 'heh.. fuck',
    src: () => import('../../assets/images/skull.gif'),
    width: 300,
    height: 325,
    link: 'https://animationfactory.com/',
  },
  {
    title: 'warning',
    src: () => import('../../assets/images/mentalhealth.gif'),
    width: 225,
    height: 70,
  },
  {
    title: 'ONLY ON AMAZON',
    src: () => import('../../assets/images/amazon.gif'),
    width: 275,
    height: 80,
    link: 'https://www.amazon.com/',
  },
  {
    title: 'cool ass site',
    src: () => import('../../assets/images/punk.gif'),
    width: 275,
    height: 175,
  },
  {
    title: 'viruses',
    src: () => import('../../assets/images/viruses.gif'),
    width: 275,
    height: 175,
    link: 'https://www.microsoft.com/en-us/',
  },
  {
    title: 'free online virus check',
    src: () => import('../../assets/images/viruscheck.gif'),
    width: 325,
    height: 275,
    link: 'https://www.virustotal.com/gui/home/upload',
  },
]

type Props = {
  variant: PageVariant
  adBlockEnabled: boolean
  adBlockSoundEnabled: boolean
  onAdBlocked: () => void
}

let adCounter = 0

function AdInstance({
  ad,
  variant,
  onClose,
}: {
  ad: Ad
  variant: PageVariant
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ADS_ENABLED || !ref.current) return
    ref.current.style.width = `${ad.width}px`
    ref.current.style.height = `${ad.height + 40}px`
    ref.current.style.top = ad.y
    ref.current.style.left = ad.x
    ref.current.style.display = 'flex'
    bringPopupToFront(ref.current)
  }, [])

  return (
    <Popup
      id={`ad-${ad.id}`}
      title={ad.title}
      iconSrc={Critical}
      exitSrc={exitImg}
      nonScalable
      popupRef={ref}
      noSave
      className={getPopupVariantClass(variant)}
      onClose={onClose}
    >
      <div className="adPopupContent">
        {ad.kind === 'sleep-journal' ? (
          <a
            href={ad.link ?? 'https://simple-sleep-journal.kvvz.xyz/'}
            target="_blank"
            rel="noopener noreferrer"
            className="sj-ad"
          >
            <div className="sj-ad-ticker">
              <span className="sj-ad-blink">★ FREE ANDROID APK ★ ZERO ADS!! ★</span>
            </div>
            <div className="sj-ad-body">
              <div className="sj-ad-icon-box">
                <img
                  className="sj-ad-icon"
                  src={ad.banner}
                  alt="simple sleep journal icon"
                  draggable={false}
                />
              </div>
              <div className="sj-ad-copy">
                <div className="sj-ad-title">simple sleep journal</div>
                <div className="sj-ad-sub">
                  offline sleep, mood &amp; task tracker
                </div>
                <div className="sj-ad-tags">
                  100% offline · local sqlite · open source
                </div>
                <span className="sj-ad-cta">▶ GET IT FREE ↗</span>
              </div>
            </div>
          </a>
        ) : (
          <a
            href={ad.link ?? 'https://gifcities.org'}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              className="adBanner"
              src={ad.banner}
              alt={ad.title}
            />
          </a>
        )}
      </div>
    </Popup>
  )
}

export default function AdPopup({
  variant,
  adBlockEnabled,
  adBlockSoundEnabled,
  onAdBlocked,
}: Props) {
  const [ads, setAds] = useState<Ad[]>([])
  const adsRef = useRef<Ad[]>(ads)
  const bannerCacheRef = useRef<Map<number, string>>(new Map())
  const loadingRef = useRef(false)

  useEffect(() => {
    adsRef.current = ads
  }, [ads])

  useEffect(() => {
    if (!ADS_ENABLED) return

    let cancelled = false
    const params = new URLSearchParams(window.location.search)
    const fastAds = params.get('fastads') === '1'
    const forcedAd = params.get('ad')
    const intervalMs = fastAds ? 1500 : AD_INTERVAL_MS

    const spawnByIndex = async (defIndex: number) => {
      const mobile = isMobileViewport()
      const maxAds = mobile ? 2 : 5
      if (adsRef.current.length >= maxAds || loadingRef.current) return
      const def = AD_DEFS[defIndex]
      if (!def) return

      try {
        loadingRef.current = true
        let banner = bannerCacheRef.current.get(defIndex)
        if (!banner) {
          banner = (await def.src()).default
          bannerCacheRef.current.set(defIndex, banner)
        }
        if (cancelled) return

        const width = mobile
          ? Math.min(def.width, Math.max(180, window.innerWidth - 28))
          : def.width
        const height = mobile
          ? Math.max(60, Math.round(def.height * (width / def.width)))
          : def.height
        const x = mobile
          ? `${Math.floor(Math.random() * Math.max(8, window.innerWidth - width - 16)) + 8}px`
          : `${Math.floor(Math.random() * 60) + 5}%`
        const y = mobile
          ? `${Math.floor(Math.random() * Math.max(12, window.innerHeight - height - 120)) + 12}px`
          : `${Math.floor(Math.random() * 50) + 10}%`
        const nextAd: Ad = {
          id: adCounter++,
          defIndex,
          kind: def.kind ?? 'gif',
          title: def.title,
          banner,
          width,
          height,
          link: def.link,
          x,
          y,
        }

        setAds((prev) => {
          if (prev.length >= maxAds || prev.some((a) => a.defIndex === defIndex)) {
            return prev
          }
          playSound('adSpawn')
          return [...prev, nextAd]
        })
      } catch (e) {
        console.error('lazy ad load failed:', e)
      } finally {
        loadingRef.current = false
      }
    }

    let forcedTimer: number | null = null
    if (forcedAd === 'sleep') {
      forcedTimer = window.setTimeout(() => {
        void spawnByIndex(0)
      }, 300)
    }

    const interval = setInterval(async () => {
      if (!fastAds && Math.random() > 0.5) return

      if (adBlockEnabled) {
        if (adBlockSoundEnabled) playSound('adblockBlock')
        onAdBlocked()
        return
      }

      const activeIndices = new Set(adsRef.current.map((a) => a.defIndex))
      const availableIndices: number[] = []
      for (let i = 0; i < AD_DEFS.length; i++) {
        if (!activeIndices.has(i)) availableIndices.push(i)
      }
      if (availableIndices.length === 0) return

      const defIndex =
        availableIndices[Math.floor(Math.random() * availableIndices.length)]
      await spawnByIndex(defIndex)
    }, intervalMs)

    return () => {
      cancelled = true
      if (forcedTimer !== null) window.clearTimeout(forcedTimer)
      clearInterval(interval)
    }
  }, [adBlockEnabled, adBlockSoundEnabled, onAdBlocked])

  return (
    <>
      {ads.map((ad) => (
        <AdInstance
          key={ad.id}
          ad={ad}
          variant={variant}
          onClose={() => setAds((prev) => prev.filter((a) => a.id !== ad.id))}
        />
      ))}
    </>
  )
}
