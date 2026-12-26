import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import Popup from '../Popup/Popup'
import volumeIcon from '../../assets/images/icons/Volume/Volume_32x32.webp'
import volumeAltIcon from '../../assets/images/icons/Volume Alt/Volume Alt_32x32.webp'
import muteIcon from '../../assets/images/icons/Mute/Mute_32x32.webp'
import discImg from '../../assets/images/icons/disc/disc_64x64.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import {
  applyInitialVolume,
  DEFAULT_VOLUME_SLIDER,
  gainToSlider,
  getMusicQueueState,
  getSavedVolumeGain,
  musicNext,
  musicPrev,
  musicSeek,
  musicSetVolume,
  musicTogglePlay,
  sliderToGain,
} from '../../lib/musicController'
import { playSound } from '../../lib/sounds'

import './musicControlPopup.css'

type Props = {
  variant: PageVariant
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const rem = total % 60
  return `${mins}:${rem.toString().padStart(2, '0')}`
}

function PrevIcon() {
  return (
    <svg
      className="music-svg"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2.5" y="3" width="2" height="10" rx="0.6" />
      <path d="M13 3.2L6 8l7 4.8V3.2z" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg
      className="music-svg"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 3.2L10 8l-7 4.8V3.2z" />
      <rect x="11.5" y="3" width="2" height="10" rx="0.6" />
    </svg>
  )
}

function PlaySvg() {
  return (
    <svg
      className="music-svg"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 3.2L13 8l-8 4.8V3.2z" />
    </svg>
  )
}

function PauseSvg() {
  return (
    <svg
      className="music-svg"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="3" height="10" rx="0.8" />
      <rect x="9" y="3" width="3" height="10" rx="0.8" />
    </svg>
  )
}

function subscribeMusicQueue(onStoreChange: () => void) {
  window.addEventListener('music:trackChange', onStoreChange)
  return () => window.removeEventListener('music:trackChange', onStoreChange)
}

export default function MusicControlPopup({ variant }: Props) {
  const queue = useSyncExternalStore(
    subscribeMusicQueue,
    getMusicQueueState,
    getMusicQueueState
  )
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [sliderPos, setSliderPos] = useState(() =>
    gainToSlider(getSavedVolumeGain())
  )
  const [lyricsView, setLyricsView] = useState<{
    title: string
    lines: string[]
  } | null>(null)

  const lastNonZeroSliderRef = useRef(
    sliderPos > 0 ? sliderPos : DEFAULT_VOLUME_SLIDER
  )
  const discClickCountRef = useRef(0)
  const isSeekingRef = useRef(false)

  useEffect(() => {
    const audio = document.getElementById(
      'background-music'
    ) as HTMLAudioElement | null
    if (!audio) return

    if (audio.dataset.volInit !== '1') {
      applyInitialVolume(audio)
    }

    const syncPlay = () => setIsPlaying(!audio.paused)
    const syncTime = () => {
      if (!isSeekingRef.current) {
        setCurrentTime(audio.currentTime || 0)
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
    }
    const syncMeta = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
      setCurrentTime(audio.currentTime || 0)
    }
    const syncVol = () => {
      if (audio.dataset.volInit !== '1') return
      const nextPos = gainToSlider(audio.volume)
      setSliderPos(nextPos)
      if (nextPos > 0) lastNonZeroSliderRef.current = nextPos
    }

    syncPlay()
    syncMeta()
    syncVol()

    audio.addEventListener('play', syncPlay)
    audio.addEventListener('pause', syncPlay)
    audio.addEventListener('timeupdate', syncTime)
    audio.addEventListener('loadedmetadata', syncMeta)
    audio.addEventListener('durationchange', syncMeta)
    audio.addEventListener('volumechange', syncVol)

    return () => {
      audio.removeEventListener('play', syncPlay)
      audio.removeEventListener('pause', syncPlay)
      audio.removeEventListener('timeupdate', syncTime)
      audio.removeEventListener('loadedmetadata', syncMeta)
      audio.removeEventListener('durationchange', syncMeta)
      audio.removeEventListener('volumechange', syncVol)
    }
  }, [])

  useEffect(() => {
    if (!lyricsView) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLyricsView(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lyricsView])

  function handleSliderChange(nextPos: number) {
    const clamped = Math.max(0, Math.min(1, nextPos))
    setSliderPos(clamped)
    if (clamped > 0) lastNonZeroSliderRef.current = clamped
    musicSetVolume(sliderToGain(clamped))
  }

  function handleMuteToggle() {
    if (sliderPos > 0) {
      lastNonZeroSliderRef.current = sliderPos
      handleSliderChange(0)
    } else {
      handleSliderChange(lastNonZeroSliderRef.current || DEFAULT_VOLUME_SLIDER)
    }
  }

  function handleDiscClick() {
    discClickCountRef.current += 1
    if (discClickCountRef.current < 5) return
    discClickCountRef.current = 0
    playSound('easterEgg')

    const fileBase = queue.current?.fileBase
    if (!fileBase) return
    const displayTitle = queue.current?.title || fileBase

    fetch(`/lyrics/${encodeURIComponent(fileBase)}.txt`)
      .then(async (r) => {
        if (!r.ok) throw new Error('not found')
        const contentType = r.headers.get('content-type') || ''
        const text = await r.text()
        if (
          contentType.includes('text/html') ||
          /^\s*(?:<!doctype\s+html|<html\b)/i.test(text)
        ) {
          throw new Error('not found')
        }
        return text
      })
      .then((data) => {
        setLyricsView({
          title: displayTitle,
          lines: data.split(/\r?\n/),
        })
      })
      .catch(() => {
        setLyricsView({
          title: displayTitle,
          lines: [`no lyrics found for "${displayTitle}" :(`],
        })
      })
  }

  const track = queue.current
  const seekPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0
  const volDisplayPct = Math.round(sliderPos * 100)

  return (
    <>
      <Popup
        id="music"
        title="music"
        iconSrc={volumeIcon}
        exitSrc={exitImg}
        className={getPopupVariantClass(variant)}
        nonScalable
        defaultPos={{
          bottom: '44.5%',
          left: '83.8%',
          width: '288px',
          height: '224px',
        }}
      >
        <div className="popupContent music-content">
          <div className="music-player">
            {/* Left frosted glass deck */}
            <div className="music-deck">
              <div className="music-now-row">
                <button
                  type="button"
                  className={`music-disc-ring${isPlaying ? ' spinning' : ''}`}
                  onClick={handleDiscClick}
                  title="click 5 times for a surprise"
                  aria-label="Spinning CD disc"
                >
                  <img
                    className="music-disc-img"
                    src={discImg}
                    width={64}
                    height={64}
                    alt=""
                    draggable={false}
                  />
                  <span
                    className="music-disc-sheen"
                    aria-hidden="true"
                  />
                </button>

                <div className="music-now-meta">
                  <div
                    className="music-title"
                    title={track?.title || 'loading...'}
                  >
                    {track?.title || 'loading...'}
                  </div>
                  <div
                    className="music-artist"
                    title={track?.artist || ''}
                  >
                    {track?.artist ? `by ${track.artist}` : '\u00A0'}
                  </div>
                </div>
              </div>

              <div className="music-queue">
                <button
                  type="button"
                  className="music-queue-row"
                  disabled={!queue.prev}
                  onClick={() => musicPrev(false)}
                  title={
                    queue.prev ? `Play previous: ${queue.prev.title}` : undefined
                  }
                >
                  <span className="music-queue-tag">prev:</span>
                  <span className="music-queue-name">
                    {queue.prev ? queue.prev.title : '—'}
                  </span>
                </button>
                <button
                  type="button"
                  className="music-queue-row"
                  disabled={!queue.next}
                  onClick={() => musicNext(true)}
                  title={
                    queue.next ? `Play next: ${queue.next.title}` : undefined
                  }
                >
                  <span className="music-queue-tag">next:</span>
                  <span className="music-queue-name">
                    {queue.next ? queue.next.title : '...'}
                  </span>
                </button>
              </div>

              <div className="music-controls">
                <button
                  type="button"
                  className="music-btn"
                  onClick={() => musicPrev(true)}
                  title="Previous track"
                  aria-label="Previous track"
                >
                  <PrevIcon />
                </button>
                <button
                  type="button"
                  className="music-orb"
                  onClick={() => musicTogglePlay()}
                  title={isPlaying ? 'Pause' : 'Play'}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  <span className="music-orb-glyph">
                    {isPlaying ? <PauseSvg /> : <PlaySvg />}
                  </span>
                </button>
                <button
                  type="button"
                  className="music-btn"
                  onClick={() => musicNext(true)}
                  title="Next track"
                  aria-label="Next track"
                >
                  <NextIcon />
                </button>
              </div>

              <div className="music-seek-row">
                <span className="music-time">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  className="music-slider-h"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={Math.min(currentTime, duration || 100)}
                  style={{ '--pct': `${seekPct}%` } as React.CSSProperties}
                  onPointerDown={() => {
                    isSeekingRef.current = true
                  }}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value)
                    setCurrentTime(val)
                    musicSeek(val)
                  }}
                  onPointerUp={() => {
                    isSeekingRef.current = false
                  }}
                  onPointerCancel={() => {
                    isSeekingRef.current = false
                  }}
                  aria-label="Seek track position"
                />
                <span className="music-time">{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right translucent vertical volume rail */}
            <div className="music-vol-rail">
              <span className="music-vol-pct">{volDisplayPct}%</span>
              <div className="music-vol-track-wrap">
                <input
                  type="range"
                  id="volumeSlider"
                  className="music-slider-v"
                  min={0}
                  max={1}
                  step={0.01}
                  value={sliderPos}
                  style={
                    { '--pct': `${volDisplayPct}%` } as React.CSSProperties
                  }
                  onChange={(e) =>
                    handleSliderChange(parseFloat(e.target.value))
                  }
                  aria-label="Music volume"
                />
              </div>
              <button
                type="button"
                className="music-mute-btn"
                onClick={handleMuteToggle}
                title={sliderPos > 0 ? 'Mute music' : 'Unmute music'}
                aria-label={sliderPos > 0 ? 'Mute music' : 'Unmute music'}
              >
                <img
                  src={sliderPos > 0 ? volumeAltIcon : muteIcon}
                  width={20}
                  height={20}
                  alt=""
                  draggable={false}
                />
              </button>
            </div>
          </div>
        </div>
      </Popup>

      {lyricsView &&
        createPortal(
          <div
            className="lyrics-cinematic"
            role="dialog"
            aria-modal="true"
            aria-label={`Lyrics: ${lyricsView.title}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLyricsView(null)
            }}
          >
            <button
              type="button"
              className="lyrics-cinematic-close"
              onClick={() => setLyricsView(null)}
              title="Close lyrics (Esc)"
            >
              ✕ close
            </button>
            <div className="lyrics-cinematic-scroll">
              <h2 className="lyrics-cinematic-title">{lyricsView.title}</h2>
              {lyricsView.lines.map((line, i) => (
                <p
                  key={i}
                  className="lyrics-cinematic-line"
                >
                  {line || '\u00A0'}
                </p>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
