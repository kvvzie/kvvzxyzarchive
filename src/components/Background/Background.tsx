import { useLayoutEffect, useRef } from 'react'
import type { PageVariant } from '../../types/variant'
import blackBg from '../../assets/images/black/black.webp'
import { getVideoPoster } from '../../lib/videoPosters'
import {
  setVideoPending,
  waitForAudioSettled,
  waitForHeroReady,
} from '../../lib/loadStages'

const homeBgVideo = '/videos/windowsxpgrayscaledrain.mp4?v=2'
const influenceBgVideo = '/videos/mlgwindowsxpbackground.mp4?v=2'
const interestsBgVideo = '/videos/windowsxpcool2010.mp4?v=2'
const defaultBgVideo = '/videos/windowsxporiginal.mp4?v=2'

type Props = { variant: PageVariant }

function getVideo(variant: PageVariant): string {
  switch (variant) {
    case 'influence':
      return influenceBgVideo
    case 'interests':
      return interestsBgVideo
    case 'home':
      return homeBgVideo
    default:
      return defaultBgVideo
  }
}

// Track first mounted variant & whether the user has navigated away at least once
// (updated strictly inside useLayoutEffect so render stays 100% pure).
let firstMountedVariant: PageVariant | null = null
let hasNavigatedOnce = false

function BackgroundVideo({
  variant,
  src,
  poster,
}: {
  variant: PageVariant
  src: string
  poster: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    // Capture concrete DOM element immediately so unmount cleanup never sees a null ref
    const video = videoRef.current
    if (!video) return

    if (firstMountedVariant === null) {
      firstMountedVariant = variant
    } else if (variant !== firstMountedVariant) {
      hasNavigatedOnce = true
    }
    const isRouteSwitch = hasNavigatedOnce

    let cancelled = false
    let tearingDown = false
    let debounceTimer: number | null = null
    let pendingMarked = true

    setVideoPending(true)
    const clearPending = () => {
      if (!pendingMarked) return
      pendingMarked = false
      setVideoPending(false)
    }

    const tryPlay = () => {
      if (cancelled || tearingDown) return
      if (video.paused && video.getAttribute('src')) {
        video.play().catch(() => {})
      }
    }

    const onError = () => {
      if (tearingDown || !video.getAttribute('src')) return
    }

    video.addEventListener('canplay', tryPlay)
    video.addEventListener('error', onError)

    const attachAndPlay = () => {
      if (cancelled || tearingDown) return
      video.src = src
      clearPending()
      video.play().catch(() => {})
    }

    if (isRouteSwitch) {
      // 150ms settle debounce while poster displays at 0ms — rapid Explorer clicks never pile up 206 streams
      debounceTimer = window.setTimeout(attachAndPlay, 150)
    } else {
      void waitForHeroReady(350)
        .then(() => waitForAudioSettled(300))
        .then(() => {
          if (!cancelled) attachAndPlay()
        })
    }

    return () => {
      cancelled = true
      tearingDown = true
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      clearPending()
      video.removeEventListener('canplay', tryPlay)
      video.removeEventListener('error', onError)
      video.pause()
      if (video.getAttribute('src')) {
        video.removeAttribute('src')
        video.load() // Forces immediate HTTP/2 RST_STREAM in Firefox & Chrome
      }
    }
  }, [variant, src])

  return (
    <video
      ref={videoRef}
      className="background"
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    />
  )
}

export default function Background({ variant }: Props) {
  const poster = getVideoPoster(variant)
  const src = getVideo(variant)

  return (
    <>
      <img
        className="blackbackground"
        src={blackBg}
        width={1}
        height={1}
        alt=""
        aria-hidden="true"
      />
      <img
        className="background-poster"
        src={poster}
        fetchPriority="high"
        decoding="sync"
        alt=""
        aria-hidden="true"
      />
      <div id="background-container">
        <BackgroundVideo
          key={variant}
          variant={variant}
          src={src}
          poster={poster}
        />
      </div>
    </>
  )
}
