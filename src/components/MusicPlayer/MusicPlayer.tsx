import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  applyInitialVolume,
  musicNext,
  musicPrepareQueue,
  musicSetVolume,
  musicStartInitialAudio,
  musicUnlockFromGesture,
} from '../../lib/musicController'
import { waitForHeroReady } from '../../lib/loadStages'

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)

  // Apply saved/default 30% volume synchronously before any child effects inspect audio.volume
  useLayoutEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    applyInitialVolume(audio)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    applyInitialVolume(audio)

    window.setVolume = (value: string) => {
      const next = parseFloat(value)
      if (!Number.isFinite(next)) return
      musicSetVolume(next)
    }

    // Prepare track queue & tiny 80B .disc metadata immediately (0 bytes of MP3 downloaded yet)
    musicPrepareQueue()

    let cancelled = false
    void waitForHeroReady(350).then(() => {
      if (!cancelled) musicStartInitialAudio()
    })

    const onEnded = () => musicNext(false)
    const onError = () => {
      // Ignore intentional teardown errors when clearing src after NotAllowedError
      if (audio.dataset.tearingDown === '1' || !audio.getAttribute('src')) {
        return
      }
    }
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)

    // Unlock autoplay on first user gesture (important on mobile & Firefox strict autoplay)
    const unlock = () => {
      const started = musicUnlockFromGesture()
      if (started) {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })

    return () => {
      cancelled = true
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  return (
    <audio
      ref={audioRef}
      id="background-music"
      preload="none"
    >
      Your browser does not support the audio element.
    </audio>
  )
}
