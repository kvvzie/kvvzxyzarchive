import { useEffect, useState } from 'react'
import Popup from '../Popup/Popup'
import ieMediaIcon from '../../assets/images/icons/IE Media/IE Media_32x32.webp'
import playIcon from '../../assets/images/icons/Play/Play_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'

import './spyifyPopup.css'

type Props = {
  variant: PageVariant
}

interface ArtistLink {
  name: string
  url: string | null
}

interface TrackData {
  trackId: string
  trackName: string
  artistName: string
  artists: ArtistLink[]
  albumName: string
  albumUrl: string | null
  albumCover: string | null
  spotifyUrl: string
  durationMs: number | null
  progressMs: number | null
  receivedAt: number
}

interface LastPlayedData {
  trackId: string
  trackName: string
  artistName: string
  artists: ArtistLink[]
  albumName: string
  albumUrl: string | null
  albumCover: string | null
  spotifyUrl: string
  playedAt: number | null
}

const PLAYLIST_URL = 'https://open.spotify.com/playlist/7ifDWN3JDdehu3aCNmT6Af'
const DEFAULT_PLAYLIST_TITLE = '40 letnia rozwódka🎀🎀🎀'
const DEFAULT_PLAYLIST_COVER =
  'https://mosaic.scdn.co/300/ab67616d00001e02653c39a6bd97920027c22abcab67616d00001e0279847c6b936d28f6603d44d7ab67616d00001e027abdd3953c54453cf6808ec6ab67616d00001e02f629597bab6b22bb42152dde'

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? '' : 's'}`
}

function formatPlayedAgo(playedAtMs: number | null, nowMs: number): string {
  if (!playedAtMs) return 'last played'
  const diffSec = Math.max(0, Math.floor((nowMs - playedAtMs) / 1000))
  if (diffSec < 60) return 'last played just now'
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `last played ${plural(mins, 'minute')} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `last played ${plural(hours, 'hour')} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `last played ${plural(days, 'day')} ago`
  if (days < 30) return `last played ${plural(Math.floor(days / 7), 'week')} ago`
  if (days < 365) return `last played ${plural(Math.floor(days / 30), 'month')} ago`
  return `last played ${plural(Math.floor(days / 365), 'year')} ago`
}

function safeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null
  try {
    const parsed = new URL(raw.trim())
    return parsed.protocol === 'https:' ? parsed.href : null
  } catch {
    return null
  }
}

function parseArtists(raw: unknown): ArtistLink[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (a: unknown): a is { name: string; url?: string | null } =>
        Boolean(
          a &&
            typeof a === 'object' &&
            typeof (a as { name?: unknown }).name === 'string'
        )
    )
    .map((a) => ({
      name: a.name,
      url: safeHttpsUrl(a.url),
    }))
}

export default function SpyifyPopup({ variant }: Props) {
  const [track, setTrack] = useState<TrackData | null>(null)
  const [lastPlayed, setLastPlayed] = useState<LastPlayedData | null>(null)
  const [playlistCover, setPlaylistCover] = useState(DEFAULT_PLAYLIST_COVER)
  const [playlistTitle, setPlaylistTitle] = useState(DEFAULT_PLAYLIST_TITLE)
  const [statusText, setStatusText] = useState('connecting...')
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    let closed = false
    let ws: WebSocket | null = null
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let reconnectDelay = 2000

    function connect() {
      if (closed) return
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      ws = new WebSocket(`${proto}//${window.location.host}/ws/currently-playing`)

      ws.onopen = () => {
        reconnectDelay = 2000
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          const safePlaylistCover = safeHttpsUrl(data.playlistCover)
          if (safePlaylistCover) {
            setPlaylistCover(safePlaylistCover)
          }
          if (typeof data.playlistTitle === 'string' && data.playlistTitle) {
            setPlaylistTitle(data.playlistTitle)
          }
          if (data.lastPlayed && typeof data.lastPlayed.trackId === 'string') {
            const lp = data.lastPlayed
            setLastPlayed({
              trackId: lp.trackId,
              trackName: lp.trackName || 'Unknown track',
              artistName: lp.artistName || 'Unknown artist',
              artists: parseArtists(lp.artists),
              albumName: typeof lp.albumName === 'string' ? lp.albumName : '',
              albumUrl: safeHttpsUrl(lp.albumUrl),
              albumCover: safeHttpsUrl(lp.albumCover),
              spotifyUrl:
                safeHttpsUrl(lp.spotifyUrl) ||
                `https://open.spotify.com/track/${encodeURIComponent(lp.trackId)}`,
              playedAt: typeof lp.playedAt === 'number' ? lp.playedAt : null,
            })
          }

          if (data.error || !data.trackId) {
            setTrack(null)
            setStatusText("kvvzie isn't listening right now")
            setNowMs(Date.now())
          } else {
            setTrack({
              trackId: data.trackId,
              trackName: data.trackName || 'Unknown track',
              artistName: data.artistName || 'Unknown artist',
              artists: parseArtists(data.artists),
              albumName: typeof data.albumName === 'string' ? data.albumName : '',
              albumUrl: safeHttpsUrl(data.albumUrl),
              albumCover: safeHttpsUrl(data.albumCover),
              spotifyUrl:
                safeHttpsUrl(data.spotifyUrl) ||
                `https://open.spotify.com/track/${encodeURIComponent(data.trackId)}`,
              durationMs:
                typeof data.durationMs === 'number' ? data.durationMs : null,
              progressMs:
                typeof data.progressMs === 'number' ? data.progressMs : null,
              receivedAt: Date.now(),
            })
            setStatusText('')
            setNowMs(Date.now())
          }
        } catch {
          // ignore malformed messages
        }
      }

      ws.onclose = () => {
        if (closed) return
        reconnectTimer = setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 15000)
          connect()
        }, reconnectDelay)
      }

      ws.onerror = () => {
        ws?.close()
      }
    }

    connect()

    return () => {
      closed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      ws?.close()
    }
  }, [])

  // Smooth local progress bar ticker (1s while playing, 60s for "last played Xm ago")
  useEffect(() => {
    if (track && track.durationMs !== null && track.progressMs !== null) {
      const timer = setInterval(() => setNowMs(Date.now()), 1000)
      return () => clearInterval(timer)
    }
    if (!track && lastPlayed?.playedAt) {
      const timer = setInterval(() => setNowMs(Date.now()), 60000)
      return () => clearInterval(timer)
    }
  }, [track, lastPlayed?.playedAt])

  const liveProgressMs =
    track && track.durationMs !== null && track.progressMs !== null
      ? Math.min(
          track.durationMs,
          track.progressMs + Math.max(0, nowMs - track.receivedAt)
        )
      : null
  const progressPct =
    liveProgressMs !== null && track?.durationMs
      ? Math.min(100, Math.max(0, (liveProgressMs / track.durationMs) * 100))
      : 0

  const activeItem = track ?? lastPlayed
  const isLive = Boolean(track)
  const showAlbum = Boolean(activeItem?.albumName)
  const coverHref = activeItem?.albumUrl || activeItem?.spotifyUrl || PLAYLIST_URL

  return (
    <Popup
      id="spyify"
      title="spyify"
      iconSrc={ieMediaIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      nonScalable
      defaultPos={{
        bottom: '20%',
        left: '1.25%',
        width: '348px',
        height: '200px',
      }}
    >
      <div className="popupContent spyify-content">
        {activeItem ? (
          <div
            className={`spyify-card ${isLive ? 'spyify-playing' : 'spyify-last-played'}`}
          >
            {activeItem.albumCover && (
              <div
                className="spyify-card-bg"
                style={{
                  backgroundImage: `url(${JSON.stringify(activeItem.albumCover)})`,
                }}
                aria-hidden="true"
              />
            )}
            <div
              className="spyify-card-scrim"
              aria-hidden="true"
            />
            <div className="spyify-card-inner">
              <div className="spyify-top">
                <span className="spyify-heading">
                  {isLive
                    ? 'what is kvvzie listening to?'
                    : "kvvzie isn't listening right now"}
                </span>
                {!isLive && (
                  <span className="spyify-sub-status">
                    {formatPlayedAgo(lastPlayed?.playedAt ?? null, nowMs)}
                  </span>
                )}
              </div>

              <div className="spyify-main-row">
                <a
                  href={coverHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spyify-cover-wrap"
                  title={
                    activeItem.albumName
                      ? `Open album "${activeItem.albumName}" on Spotify`
                      : `Open "${activeItem.trackName}" on Spotify`
                  }
                >
                  <img
                    className="spyify-cover"
                    src={activeItem.albumCover || playlistCover}
                    width={100}
                    height={100}
                    decoding="async"
                    alt={activeItem.albumName || activeItem.trackName}
                  />
                </a>

                <div className="spyify-meta">
                  <a
                    href={activeItem.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spyify-track"
                    title={`Open "${activeItem.trackName}" on Spotify`}
                  >
                    {activeItem.trackName}
                  </a>
                  <div
                    className="spyify-artist"
                    title={activeItem.artistName}
                  >
                    {activeItem.artists.length > 0
                      ? activeItem.artists.map((artist, idx) => (
                          <span key={`${artist.name}-${idx}`}>
                            {idx > 0 && ', '}
                            {artist.url ? (
                              <a
                                href={artist.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="spyify-artist-link"
                                title={`Open ${artist.name} on Spotify`}
                              >
                                {artist.name}
                              </a>
                            ) : (
                              <span>{artist.name}</span>
                            )}
                          </span>
                        ))
                      : activeItem.artistName}
                  </div>
                  {showAlbum && (
                    <div
                      className="spyify-album-row"
                      title={activeItem.albumName}
                    >
                      {activeItem.albumUrl ? (
                        <a
                          href={activeItem.albumUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="spyify-album-link"
                          title={`Open album "${activeItem.albumName}" on Spotify`}
                        >
                          {activeItem.albumName}
                        </a>
                      ) : (
                        <span className="spyify-album-text">
                          {activeItem.albumName}
                        </span>
                      )}
                    </div>
                  )}
                  <a
                    href={activeItem.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spyify-btn"
                  >
                    <img
                      src={playIcon}
                      width={16}
                      height={16}
                      alt=""
                      draggable={false}
                      className="spyify-btn-icon"
                    />
                    <span>open in spotify</span>
                  </a>
                </div>
              </div>

              {isLive && liveProgressMs !== null && track?.durationMs !== null && (
                <div className="spyify-progress-row">
                  <span className="spyify-time">{formatMs(liveProgressMs)}</span>
                  <div className="spyify-bar">
                    <div
                      className="spyify-bar-fill"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="spyify-time">
                    {formatMs(track!.durationMs!)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="spyify-card spyify-idle">
            <div className="spyify-card-inner">
              <div className="spyify-top">
                <span className="spyify-heading">what is kvvzie listening to?</span>
              </div>

              <div className="spyify-main-row">
                <a
                  href={PLAYLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spyify-cover-wrap"
                  title={`Open "${playlistTitle}" on Spotify`}
                >
                  <img
                    className="spyify-cover"
                    src={playlistCover}
                    width={100}
                    height={100}
                    decoding="async"
                    alt={playlistTitle}
                  />
                </a>

                <div className="spyify-meta">
                  <a
                    href={PLAYLIST_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spyify-track"
                    title={playlistTitle}
                  >
                    {playlistTitle}
                  </a>
                  <div className="spyify-idle-msg">{statusText}</div>
                  <a
                    href={PLAYLIST_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spyify-btn"
                  >
                    <img
                      src={playIcon}
                      width={16}
                      height={16}
                      alt=""
                      draggable={false}
                      className="spyify-btn-icon"
                    />
                    <span>open playlist</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Popup>
  )
}
