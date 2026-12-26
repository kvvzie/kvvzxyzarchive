import bgInterests from '../assets/images/background_interests/background_interests.webp'
import me3 from '../assets/images/me3/me3_512.webp'
import me5 from '../assets/images/me5/me5_512.webp'
import bgInfluence from '../assets/images/fuckassbackgroundimage/fuckassbackgroundimage.webp'
import me1 from '../assets/images/me/me_512.webp'
import wiiedit from '../assets/images/coolafwiiedit/coolafwiiedit_640x480.webp'
import mikrofalaedit from '../assets/images/coolafmikrofalaedit/coolafmikrofalaedit_640x480.webp'
import dsedit from '../assets/images/coolafdsedit/coolafdsedit_640x480.webp'
import gang4 from '../assets/images/gang4/gang4_512.webp'
import gang5 from '../assets/images/gang5/gang5_512.webp'
import gang1 from '../assets/images/gang1/gang1_512.webp'
import gang3 from '../assets/images/gang3/gang3_512.webp'
import gang2 from '../assets/images/gang2/gang2_512.webp'
import me4 from '../assets/images/me4/me4_512.webp'
import me2 from '../assets/images/me2/me2_512.webp'

import taskbarMlg from '../assets/images/taskbarmlg/taskbarmlg.webp'
import taskbarRed from '../assets/images/taskbar2010sred/taskbar2010sred.webp'
import taskbarPink from '../assets/images/taskbar2010spink/taskbar2010spink.webp'
import taskbarGreen from '../assets/images/taskbar2010sgreen/taskbar2010sgreen.webp'
import taskbarDefault from '../assets/images/taskbar/taskbar.webp'
import logoMlg from '../assets/images/taskbarlogomlg/taskbarlogomlg.webp'
import logoRed from '../assets/images/windnowsxplogo2010red/windnowsxplogo2010red.webp'
import logoPink from '../assets/images/windnowsxplogo2010pink/windnowsxplogo2010pink.webp'
import logoGreen from '../assets/images/windnowsxplogo2010green/windnowsxplogo2010green.webp'
import logoDefault from '../assets/images/taskbarlogo/taskbarlogo.webp'

import {
  defaultPoster,
  homePoster,
  influencePoster,
  interestsPoster,
} from './videoPosters'
import {
  isVideoPending,
  prefetchedUrls,
  prefetchImageOnce,
} from './loadStages'

// Cross-page hero backgrounds & posters first, then gallery photos & taskbar skins
const IMAGE_QUEUE: string[] = [
  bgInterests,
  bgInfluence,
  interestsPoster,
  influencePoster,
  defaultPoster,
  homePoster,
  wiiedit,
  mikrofalaedit,
  dsedit,
  me3,
  me5,
  me1,
  gang4,
  gang5,
  gang1,
  gang3,
  gang2,
  me4,
  me2,
  taskbarMlg,
  taskbarRed,
  taskbarPink,
  taskbarGreen,
  taskbarDefault,
  logoMlg,
  logoRed,
  logoPink,
  logoGreen,
  logoDefault,
]

let started = false

function waitIdle(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => resolve(), { timeout: 1500 })
      } else {
        resolve()
      }
    }, ms)
  })
}

function getBufferedEnd(el: HTMLMediaElement): number {
  if (!el.buffered || el.buffered.length === 0) return 0
  return el.buffered.end(el.buffered.length - 1)
}

function isVideoDownloadIdle(video: HTMLVideoElement | null): boolean {
  // Never treat NETWORK_EMPTY during initial gate or 150ms route-switch debounce as idle
  if (isVideoPending()) return false
  if (!video || !video.getAttribute('src')) return true

  // NETWORK_EMPTY (0) or NETWORK_IDLE (1 — browser fired suspend / stopped fetching bytes)
  if (
    video.networkState === HTMLMediaElement.NETWORK_EMPTY ||
    video.networkState === HTMLMediaElement.NETWORK_IDLE
  ) {
    return true
  }

  // Or >= 98% of the video duration is already buffered
  if (Number.isFinite(video.duration) && video.duration > 0) {
    if (getBufferedEnd(video) / video.duration >= 0.98) {
      return true
    }
  }

  return false
}

function isAudioDownloadComfortable(audio: HTMLAudioElement | null): boolean {
  if (!audio || !audio.getAttribute('src') || audio.paused) return true
  if (
    audio.networkState === HTMLMediaElement.NETWORK_EMPTY ||
    audio.networkState === HTMLMediaElement.NETWORK_IDLE
  ) {
    return true
  }
  const end = getBufferedEnd(audio)
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    if (end / audio.duration >= 0.98) return true
  }
  // At least 15s buffered ahead of current playback position
  return end - audio.currentTime >= 15
}

function waitForMediaIdle(maxWaitMs = 12000): Promise<void> {
  const checkIdle = () => {
    const video = document.querySelector<HTMLVideoElement>('video.background')
    const audio = document.getElementById(
      'background-music'
    ) as HTMLAudioElement | null
    return isVideoDownloadIdle(video) && isAudioDownloadComfortable(audio)
  }

  if (checkIdle()) return Promise.resolve()

  return new Promise((resolve) => {
    let settled = false
    let trackedVideo: HTMLVideoElement | null = null
    let trackedAudio: HTMLAudioElement | null = null

    const detach = () => {
      window.removeEventListener('bg:videoPendingChange', onCheck)
      if (trackedVideo) {
        trackedVideo.removeEventListener('suspend', onCheck)
        trackedVideo.removeEventListener('progress', onCheck)
        trackedVideo.removeEventListener('emptied', onCheck)
        trackedVideo.removeEventListener('error', onCheck)
        trackedVideo = null
      }
      if (trackedAudio) {
        trackedAudio.removeEventListener('suspend', onCheck)
        trackedAudio.removeEventListener('progress', onCheck)
        trackedAudio.removeEventListener('error', onCheck)
        trackedAudio = null
      }
    }

    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(fallbackTimer)
      window.clearInterval(rebindTimer)
      detach()
      resolve()
    }

    const bindCurrentElements = () => {
      const video = document.querySelector<HTMLVideoElement>('video.background')
      if (video !== trackedVideo) {
        if (trackedVideo) {
          trackedVideo.removeEventListener('suspend', onCheck)
          trackedVideo.removeEventListener('progress', onCheck)
          trackedVideo.removeEventListener('emptied', onCheck)
          trackedVideo.removeEventListener('error', onCheck)
        }
        trackedVideo = video
        if (trackedVideo) {
          trackedVideo.addEventListener('suspend', onCheck)
          trackedVideo.addEventListener('progress', onCheck)
          trackedVideo.addEventListener('emptied', onCheck)
          trackedVideo.addEventListener('error', onCheck)
        }
      }
      const audio = document.getElementById(
        'background-music'
      ) as HTMLAudioElement | null
      if (audio !== trackedAudio) {
        if (trackedAudio) {
          trackedAudio.removeEventListener('suspend', onCheck)
          trackedAudio.removeEventListener('progress', onCheck)
          trackedAudio.removeEventListener('error', onCheck)
        }
        trackedAudio = audio
        if (trackedAudio) {
          trackedAudio.addEventListener('suspend', onCheck)
          trackedAudio.addEventListener('progress', onCheck)
          trackedAudio.addEventListener('error', onCheck)
        }
      }
    }

    const onCheck = () => {
      bindCurrentElements()
      if (checkIdle()) finish()
    }

    bindCurrentElements()
    window.addEventListener('bg:videoPendingChange', onCheck)
    const rebindTimer = window.setInterval(onCheck, 400)
    const fallbackTimer = window.setTimeout(finish, maxWaitMs)
  })
}

export async function startBackgroundPreload(): Promise<void> {
  if (started) return
  started = true

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  if (
    nav.connection?.saveData ||
    nav.connection?.effectiveType === '2g' ||
    nav.connection?.effectiveType === 'slow-2g' ||
    nav.connection?.effectiveType === '3g'
  ) {
    return
  }

  for (const src of IMAGE_QUEUE) {
    if (prefetchedUrls.has(src)) continue
    // Yield 100% of Pi upload bandwidth whenever a background video or audio track is actively buffering
    await waitForMediaIdle(10000)
    await prefetchImageOnce(src)
    await waitIdle(150)
  }
}
