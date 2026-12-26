import clickSfx from '../assets/sounds/matthewvakaliuk73627-mouse-click-290204.mp3'
import hoverSfx from '../assets/sounds/Sample_0007.mp3'
import errorSfx from '../assets/sounds/error.mp3'
import minimizeSfx from '../assets/sounds/minimize.mp3'
import chimesSfx from '../assets/sounds/chimes.mp3'
import infoBarSfx from '../assets/sounds/information-bar.mp3'
import popupBlockedSfx from '../assets/sounds/pop-up-blocked.mp3'
import balloonSfx from '../assets/sounds/windows-xp-balloon-sound.mp3'
import chatMsgSfx from '../assets/sounds/new-message-2002-2005.mp3'
import startupTadaSfx from '../assets/sounds/tada(1).mp3'
import easterEggTadaSfx from '../assets/sounds/tada.mp3'

export type SoundName =
  | 'click'
  | 'hover'
  | 'error'
  | 'windowMinimize'
  | 'windowOpen'
  | 'windowClose'
  | 'adSpawn'
  | 'adblockBlock'
  | 'chatMsg'
  | 'startup'
  | 'easterEgg'

const SOUND_CONFIG: Record<SoundName, { src: string; volume: number }> = {
  click: { src: clickSfx, volume: 0.035 },
  hover: { src: hoverSfx, volume: 0.013 },
  error: { src: errorSfx, volume: 0.03 },
  windowMinimize: { src: minimizeSfx, volume: 0.022 },
  windowOpen: { src: chimesSfx, volume: 0.02 },
  windowClose: { src: infoBarSfx, volume: 0.02 },
  adSpawn: { src: balloonSfx, volume: 0.024 },
  adblockBlock: { src: popupBlockedSfx, volume: 0.024 },
  chatMsg: { src: chatMsgSfx, volume: 0.028 },
  startup: { src: startupTadaSfx, volume: 0.022 },
  easterEgg: { src: easterEggTadaSfx, volume: 0.032 },
}

const STORAGE_KEY = 'soundsEnabled'
const STARTUP_KEY = 'startupSoundPlayed'

let audioCtx: AudioContext | null = null
const bufferCache = new Map<SoundName, AudioBuffer>()
const loadingMap = new Map<SoundName, Promise<AudioBuffer | null>>()

export function isSoundsEnabled(): boolean {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw === null ? true : raw === 'true'
}

export function setSoundsEnabled(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEY, String(enabled))
  window.dispatchEvent(new CustomEvent('sounds:change', { detail: { enabled } }))
}

export function toggleSounds(): boolean {
  const next = !isSoundsEnabled()
  setSoundsEnabled(next)
  if (next) playSound('click')
  return next
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (audioCtx) return audioCtx
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  try {
    audioCtx = new Ctor()
  } catch {
    return null
  }
  return audioCtx
}

function loadBuffer(
  ctx: AudioContext,
  name: SoundName
): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(name)
  if (cached) return Promise.resolve(cached)

  const existing = loadingMap.get(name)
  if (existing) return existing

  const cfg = SOUND_CONFIG[name]
  if (!cfg) return Promise.resolve(null)

  const promise = fetch(cfg.src)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
    .then((buf) => {
      if (buf) bufferCache.set(name, buf)
      loadingMap.delete(name)
      return buf
    })
    .catch(() => {
      loadingMap.delete(name)
      return null
    })

  loadingMap.set(name, promise)
  return promise
}

function playDecodedBuffer(
  ctx: AudioContext,
  buf: AudioBuffer,
  volume: number
): void {
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  const source = ctx.createBufferSource()
  source.buffer = buf
  const gain = ctx.createGain()
  gain.gain.value = volume
  source.connect(gain)
  gain.connect(ctx.destination)
  source.start(0)
}

export function playSound(name: SoundName, volumeOverride?: number): void {
  if (!isSoundsEnabled()) return
  const cfg = SOUND_CONFIG[name]
  if (!cfg) return

  const vol = volumeOverride ?? cfg.volume
  const ctx = getAudioContext()
  if (!ctx) {
    // Fallback for environments without Web Audio API
    const audio = new Audio(cfg.src)
    audio.volume = vol
    audio.play().catch(() => {})
    return
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const cached = bufferCache.get(name)
  if (cached) {
    playDecodedBuffer(ctx, cached, vol)
    return
  }

  void loadBuffer(ctx, name).then((buf) => {
    if (buf && isSoundsEnabled()) {
      playDecodedBuffer(ctx, buf, vol)
    }
  })
}

const CLICKABLE_SELECTOR = [
  'button',
  'a',
  '.desktop-icon',
  '.taskbarItem',
  '.taskbarlogo',
  '.context-menu-item',
  '.adBlockButton',
  '#cds',
  'input[type="submit"]',
  'input[type="checkbox"]',
].join(', ')

const HOVER_SELECTOR = [
  '.desktop-icon',
  '.context-menu-item',
  '.taskbarItem',
  '.popupWinBtn',
].join(', ')

export function installGlobalClickSound(): () => void {
  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return

    // Play startup chime once per session on first user gesture
    if (sessionStorage.getItem(STARTUP_KEY) !== '1') {
      sessionStorage.setItem(STARTUP_KEY, '1')
      playSound('startup')
    }

    const target = e.target as HTMLElement | null
    if (!target) return
    const clickable = target.closest(CLICKABLE_SELECTOR)
    if (!clickable) return
    if ((clickable as HTMLButtonElement).disabled) return
    playSound('click')
  }

  let lastHoverEl: Element | null = null
  let lastHoverAt = 0

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const target = e.target as HTMLElement | null
    const hoverEl = target?.closest(HOVER_SELECTOR) ?? null
    if (!hoverEl) {
      lastHoverEl = null
      return
    }
    if (hoverEl === lastHoverEl) return
    lastHoverEl = hoverEl

    const now = performance.now()
    if (now - lastHoverAt < 75) return
    lastHoverAt = now
    playSound('hover')
  }

  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('pointerover', onPointerOver, true)
  return () => {
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('pointerover', onPointerOver, true)
  }
}
