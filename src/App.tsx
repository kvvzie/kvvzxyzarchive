import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { getPageVariant, applyPageMeta } from './lib/getPageVariant'
import { applyBodyVariant } from './lib/applyBodyVariant'
import { installGlobalClickSound } from './lib/sounds'
import {
  getLatestAnnouncement,
  type SiteAnnouncement,
} from './lib/announcement'
import type { PageVariant } from './types/variant'

import Background from './components/Background/Background'
import DesktopIcons from './components/DesktopIcons/DesktopIcons'
import ContextMenu from './components/ContextMenu/ContextMenu'
import ActionDenied from './components/ActionDenied/ActionDenied'
import Taskbar from './components/Taskbar/Taskbar'
import ExplorerPopup from './components/ExplorerPopup/ExplorerPopup'
import SocialsPopup from './components/SocialsPopup/SocialsPopup'
import MusicControlPopup from './components/MusicControlPopup/MusicControlPopup'
import SpyifyPopup from './components/SpyifyPopup/SpyifyPopup'
import ChatPopup from './components/ChatPopup/ChatPopup'
import MusicPlayer from './components/MusicPlayer/MusicPlayer'
import CursorTrail from './components/CursorTrail/CursorTrail'
import AdBlockerPopup from './components/AdBlockerPopop/AdBlockerPopup'

import Home from './pages/Home/Home'
import Interests from './pages/Interests/Interests'
import Influence from './pages/Influence/Influence'
import Pictures from './pages/Pictures/Pictures'
import Donations from './pages/Donations/Donations'
import Cds from './pages/Cds/Cds'

const PizzeriaNotice = lazy(
  () => import('./components/PizzeriaNotice/PizzeriaNotice')
)
const GlobalNoticePopup = lazy(
  () => import('./components/GlobalNoticePopup/GlobalNoticePopup')
)
const AdPopup = lazy(() => import('./components/AdPopup/AdPopup'))

function shouldMountPizzeriaNotice(): boolean {
  if (typeof window === 'undefined') return false
  if (window.location.protocol === 'http:') return true
  return new URLSearchParams(window.location.search).get('pizzeria') === '1'
}

function shouldMountAdsImmediately(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  return params.get('fastads') === '1' || params.get('ad') === 'sleep'
}

function SharedUi({ variant }: { variant: PageVariant }) {
  const [adBlockEnabled, setAdBlockEnabled] = useState(() => {
    return localStorage.getItem('adBlockEnabled') === 'true'
  })
  const [adBlockSoundEnabled, setAdBlockSoundEnabled] = useState(() => {
    const raw = localStorage.getItem('adBlockSoundEnabled')
    return raw === null ? true : raw === 'true'
  })
  const [adsBlocked, setAdsBlocked] = useState(0)

  // Keep heavy/conditional overlays off initial load, while ContextMenu & ActionDenied stay 0ms instant
  const [mountGlobalNotice, setMountGlobalNotice] = useState(() =>
    Boolean(getLatestAnnouncement()?.enabled)
  )
  const [mountAds, setMountAds] = useState(() => shouldMountAdsImmediately())

  useEffect(() => {
    if (mountGlobalNotice) return
    const onAnnouncement = (e: Event) => {
      const detail = (e as CustomEvent<SiteAnnouncement>).detail
      if (detail?.enabled) setMountGlobalNotice(true)
    }
    window.addEventListener('site:announcement', onAnnouncement)
    return () => {
      window.removeEventListener('site:announcement', onAnnouncement)
    }
  }, [mountGlobalNotice])

  useEffect(() => {
    if (mountAds) return
    let t: number | null = null
    const scheduleAds = () => {
      t = window.setTimeout(() => setMountAds(true), 1800)
    }
    if (document.readyState === 'complete') {
      scheduleAds()
    } else {
      window.addEventListener('load', scheduleAds, { once: true })
    }
    return () => {
      window.removeEventListener('load', scheduleAds)
      if (t !== null) window.clearTimeout(t)
    }
  }, [mountAds])

  const handleToggle = useCallback(() => {
    setAdBlockEnabled((prev) => {
      const next = !prev
      localStorage.setItem('adBlockEnabled', String(next))
      return next
    })
  }, [])

  const handleToggleSound = useCallback(() => {
    setAdBlockSoundEnabled((prev) => {
      const next = !prev
      localStorage.setItem('adBlockSoundEnabled', String(next))
      return next
    })
  }, [])

  const handleAdBlocked = useCallback(() => {
    setAdsBlocked((prev) => prev + 1)
  }, [])

  const showPizzeria = shouldMountPizzeriaNotice()

  return (
    <>
      <CursorTrail />
      <Background variant={variant} />
      <DesktopIcons variant={variant} />
      <ExplorerPopup variant={variant} />
      <SocialsPopup variant={variant} />
      <MusicPlayer />
      <MusicControlPopup variant={variant} />
      <SpyifyPopup variant={variant} />
      <ChatPopup variant={variant} />
      <Taskbar variant={variant} />
      <AdBlockerPopup
        variant={variant}
        enabled={adBlockEnabled}
        soundEnabled={adBlockSoundEnabled}
        adsBlocked={adsBlocked}
        onToggle={handleToggle}
        onToggleSound={handleToggleSound}
      />
      <ContextMenu variant={variant} />
      <ActionDenied variant={variant} />
      <Suspense fallback={null}>
        {mountAds && (
          <AdPopup
            variant={variant}
            adBlockEnabled={adBlockEnabled}
            adBlockSoundEnabled={adBlockSoundEnabled}
            onAdBlocked={handleAdBlocked}
          />
        )}
        {showPizzeria && <PizzeriaNotice variant={variant} />}
        {mountGlobalNotice && <GlobalNoticePopup variant={variant} />}
      </Suspense>
    </>
  )
}

export default function App() {
  useEffect(() => {
    const cleanupSounds = installGlobalClickSound()

    let timer: number | null = null
    let triggered = false

    const runPreload = () => {
      if (triggered) return
      triggered = true
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
      if (timer !== null) {
        window.clearTimeout(timer)
        timer = null
      }
      const start = () => {
        void import('./lib/preload').then((m) => m.startBackgroundPreload())
      }
      if ('requestIdleCallback' in window) {
        requestIdleCallback(start, { timeout: 4000 })
      } else {
        start()
      }
    }

    const onInteract = () => {
      if (timer !== null) window.clearTimeout(timer)
      timer = window.setTimeout(runPreload, 400)
    }

    const scheduleAfterLoad = () => {
      window.addEventListener('pointerdown', onInteract, {
        once: true,
        passive: true,
      })
      window.addEventListener('keydown', onInteract, {
        once: true,
        passive: true,
      })
      timer = window.setTimeout(runPreload, 2200)
    }

    if (document.readyState === 'complete') {
      scheduleAfterLoad()
    } else {
      window.addEventListener('load', scheduleAfterLoad, { once: true })
    }

    return () => {
      cleanupSounds()
      window.removeEventListener('load', scheduleAfterLoad)
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
      if (timer !== null) window.clearTimeout(timer)
    }
  }, [])

  const location = useLocation()
  const variant = getPageVariant(location.pathname)

  useLayoutEffect(() => {
    applyBodyVariant(variant)
  }, [variant])

  useEffect(() => {
    applyPageMeta(variant)
  }, [variant])

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={<Home />}
        />
        <Route
          path="/interests/*"
          element={<Interests />}
        />
        <Route
          path="/influence/*"
          element={<Influence />}
        />
        <Route
          path="/pictures/*"
          element={<Pictures />}
        />
        <Route
          path="/donations/*"
          element={<Donations />}
        />
        <Route
          path="/cds/*"
          element={<Cds />}
        />
        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />
      </Routes>
      <SharedUi variant={variant} />
    </>
  )
}
