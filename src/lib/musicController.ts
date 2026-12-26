import { markAudioSettled } from './loadStages'

export interface MusicEntry {
  file: string
  folder: string
  isMyMusic: boolean
}

export interface TrackSummary {
  file: string
  fileBase: string
  folder: string
  title: string
  artist: string
  isMyMusic: boolean
}

export interface MusicQueueState {
  current: TrackSummary | null
  prev: TrackSummary | null
  next: TrackSummary | null
}

const musicFiles = [
  // The College Dropout
  'intro.mp3', 'wedontcare.mp3', 'graduationday.mp3', 'allfallsdown.mp3',
  'illflyaway.mp3', 'spaceship.mp3', 'jesuswalks.mp3', 'neverletmedown.mp3',
  'getemhigh.mp3', 'workoutplan.mp3', 'thenewworkoutplan.mp3', 'slowjamz.mp3',
  'breatheinbreatheout.mp3', 'schoolspiritskit1.mp3', 'schoolspirit.mp3',
  'schoolspiritskit2.mp3', 'liljimmyskit.mp3', 'twowords.mp3',
  'throughthewire.mp3', 'familybusiness.mp3', 'lastcall.mp3',
  'heavyhitters.mp3', 'livininamoviepart1.mp3',
  // Graduation
  'goodmorning.mp3', 'champion.mp3', 'stronger.mp3', 'iwonder.mp3',
  'goodlife.mp3', 'canttellmenothing.mp3', 'barrybonds.mp3',
  'drunkandhotgirls.mp3', 'flashinglights.mp3', 'everythingiam.mp3',
  'theglory.mp3', 'homecoming.mp3', 'bigbrother.mp3', 'goodnight.mp3',
  'bittersweetpoetry.mp3',
  // 808s & Heartbreak
  'sayyouwill.mp3', 'welcometoheartbreak.mp3', 'heartless.mp3', 'amazing.mp3',
  'lovelockdown.mp3', 'paranoid.mp3', 'robocop.mp3', 'streetlights.mp3',
  'badnews.mp3', 'seeyouinmynightmares.mp3', 'coldestwinter.mp3', 'pinocchiostory.mp3',
  // MBDTF
  'darkfantasy.mp3', 'gorgeous.mp3', 'power.mp3', 'allofthelightsinterlude.mp3',
  'allofthelights.mp3', 'monster.mp3', 'soappalled.mp3', 'devilinanewdress.mp3',
  'runaway.mp3', 'hellofalife.mp3', 'blamegame.mp3', 'lostintheworld.mp3',
  'whowillsurviveinamerica.mp3',
  // Yeezus
  'onsight.mp3', 'blackskinhead.mp3', 'iamagod.mp3', 'newslaves.mp3',
  'holdmyliquor.mp3', 'iminit.mp3', 'bloodontheleaves.mp3', 'guilttrip.mp3',
  'senditup.mp3', 'bound2.mp3',
  // TLOP
  'ultralightbeam.mp3', 'fatherstreatchmyhandspt1.mp3', 'pt2.mp3', 'famous.mp3',
  'feedback.mp3', 'lowlights.mp3', 'highlights.mp3', 'freestyle4.mp3',
  'ilovekanye.mp3', 'waves.mp3', 'fml.mp3', 'realfriends.mp3', 'wolves.mp3',
  'frankstrack.mp3', 'silversurferintermission.mp3', '30hours.mp3',
  'nomorepartiesinla.mp3', 'facts.mp3', 'fade.mp3', 'saintpablo.mp3',
  // ye
  'ithoughtaboutkillingyou.mp3', 'yikes.mp3', 'allmine.mp3', 'wouldntleave.mp3',
  'nomistakes.mp3', 'ghosttown.mp3', 'violentcrimes.mp3',
  // MM..FOOD
  'onebeer.mp3',
]

const myMusicFiles = [
  'experiment1.mp3',
  'experiment1seperate.mp3',
  'limitlesspotential.mp3',
  'riseandshine.mp3',
]

const musicDirectory = '/music/'
const myMusicDirectory = '/mymusic/'

const weightedPool: MusicEntry[] = [
  ...myMusicFiles.flatMap((file) => [
    { file, folder: myMusicDirectory, isMyMusic: true },
    { file, folder: myMusicDirectory, isMyMusic: true },
    { file, folder: myMusicDirectory, isMyMusic: true },
  ]),
  ...musicFiles.map((file) => ({
    file,
    folder: musicDirectory,
    isMyMusic: false,
  })),
]

export const DEFAULT_VOLUME_SLIDER = 0.3

export function sliderToGain(sliderPos: number): number {
  const u = Math.max(0, Math.min(1, sliderPos))
  return u <= 0 ? 0 : Math.pow(u, 3)
}

export function gainToSlider(gain: number): number {
  const g = Math.max(0, Math.min(1, gain))
  return g <= 0 ? 0 : Math.cbrt(g)
}

export const DEFAULT_VOLUME_GAIN = sliderToGain(DEFAULT_VOLUME_SLIDER)

export function getSavedVolumeGain(): number {
  try {
    const raw = localStorage.getItem('savedVolume')
    if (raw === null) return DEFAULT_VOLUME_GAIN
    const parsed = parseFloat(raw)
    if (!Number.isFinite(parsed)) return DEFAULT_VOLUME_GAIN
    return Math.max(0, Math.min(1, parsed))
  } catch {
    return DEFAULT_VOLUME_GAIN
  }
}

export function applyInitialVolume(audio: HTMLAudioElement): number {
  const gain = getSavedVolumeGain()
  audio.volume = gain
  audio.dataset.volInit = '1'
  return gain
}

const history: MusicEntry[] = []
let historyIdx = -1
let queuedNext: MusicEntry | null = null
let lastForcedKey: string | null = null

let pendingTrackUrl: string | null = null
let initialAudioStarted = false
let userInteractedWithAudio = false

const discCache = new Map<string, { title: string; artist: string }>()
const discInFlight = new Map<string, Promise<void>>()

function getAudioElement(): HTMLAudioElement | null {
  return document.getElementById('background-music') as HTMLAudioElement | null
}

function isAutoplayKnownBlocked(): boolean {
  const nav = navigator as Navigator & {
    getAutoplayPolicy?: (type: 'mediaelement' | 'audiocontext') => string
  }
  if (typeof nav.getAutoplayPolicy === 'function') {
    try {
      return nav.getAutoplayPolicy('mediaelement') !== 'allowed'
    } catch {
      return false
    }
  }
  return false
}

function abortAudioSilently(audio: HTMLAudioElement) {
  audio.dataset.tearingDown = '1'
  audio.pause()
  audio.preload = 'none'
  if (audio.getAttribute('src')) {
    audio.removeAttribute('src')
    audio.load()
  }
  queueMicrotask(() => {
    delete audio.dataset.tearingDown
  })
}

function parseDiscText(raw: string, fallbackBase: string) {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const byIdx = lines.map((l) => l.toLowerCase()).lastIndexOf('by')
  if (byIdx > 0) {
    return {
      title: lines.slice(0, byIdx).join(' '),
      artist: lines.slice(byIdx + 1).join(' '),
    }
  }
  if (lines.length >= 2) {
    return { title: lines[0], artist: lines.slice(1).join(' ') }
  }
  if (lines.length === 1) {
    return { title: lines[0], artist: '' }
  }
  return { title: fallbackBase, artist: '' }
}

function entryToSummary(entry: MusicEntry | null): TrackSummary | null {
  if (!entry) return null
  const fileBase = entry.file.replace(/\.mp3$/i, '')
  const cached = discCache.get(fileBase)
  return {
    file: entry.file,
    fileBase,
    folder: entry.folder,
    title: cached?.title ?? fileBase,
    artist: cached?.artist ?? (entry.isMyMusic ? 'kvvzie' : ''),
    isMyMusic: entry.isMyMusic,
  }
}

let cachedQueueState: MusicQueueState = {
  current: null,
  prev: null,
  next: null,
}

function computeMusicQueueState(): MusicQueueState {
  const curEntry = historyIdx >= 0 ? (history[historyIdx] ?? null) : null
  const prevEntry = historyIdx > 0 ? (history[historyIdx - 1] ?? null) : null
  const nextEntry =
    historyIdx >= 0 && historyIdx < history.length - 1
      ? (history[historyIdx + 1] ?? null)
      : queuedNext

  return {
    current: entryToSummary(curEntry),
    prev: entryToSummary(prevEntry),
    next: entryToSummary(nextEntry),
  }
}

export function getMusicQueueState(): MusicQueueState {
  return cachedQueueState
}

function emitQueueChange() {
  cachedQueueState = computeMusicQueueState()
  window.dispatchEvent(
    new CustomEvent<MusicQueueState>('music:trackChange', {
      detail: cachedQueueState,
    })
  )
}

function ensureDiscMeta(entry: MusicEntry | null) {
  if (!entry) return
  const fileBase = entry.file.replace(/\.mp3$/i, '')
  if (discCache.has(fileBase) || discInFlight.has(fileBase)) return

  const p = fetch(`/discnames/${encodeURIComponent(fileBase)}.disc`)
    .then(async (r) => {
      if (!r.ok) throw new Error('not found')
      const ct = r.headers.get('content-type') || ''
      const text = await r.text()
      if (
        ct.includes('text/html') ||
        /^\s*(?:<!doctype\s+html|<html\b)/i.test(text)
      ) {
        throw new Error('not found')
      }
      return text
    })
    .then((data) => {
      discCache.set(fileBase, parseDiscText(data, fileBase))
      discInFlight.delete(fileBase)
      emitQueueChange()
    })
    .catch(() => {
      discCache.set(fileBase, {
        title: fileBase,
        artist: entry.isMyMusic ? 'kvvzie' : '',
      })
      discInFlight.delete(fileBase)
      emitQueueChange()
    })

  discInFlight.set(fileBase, p)
}

function pickRandomEntry(avoidFile?: string): MusicEntry {
  for (let i = 0; i < 8; i++) {
    const pick = weightedPool[Math.floor(Math.random() * weightedPool.length)]
    if (!avoidFile || pick.file !== avoidFile) return pick
  }
  return weightedPool[Math.floor(Math.random() * weightedPool.length)]
}

function entryUrl(entry: MusicEntry): string {
  return entry.folder + encodeURIComponent(entry.file)
}

function emitQueueAndMeta() {
  const entry = historyIdx >= 0 ? (history[historyIdx] ?? null) : null
  emitQueueChange()
  ensureDiscMeta(entry)
  ensureDiscMeta(historyIdx > 0 ? history[historyIdx - 1] : null)
  ensureDiscMeta(
    historyIdx < history.length - 1 ? history[historyIdx + 1] : queuedNext
  )
}

function startAudioStream(
  audio: HTMLAudioElement,
  url: string,
  fromGesture: boolean
) {
  pendingTrackUrl = null
  audio.preload = 'auto'
  audio.src = url

  const settle = () => {
    audio.removeEventListener('canplay', settle)
    audio.removeEventListener('error', settle)
    markAudioSettled()
  }
  audio.addEventListener('canplay', settle, { once: true })
  audio.addEventListener('error', settle, { once: true })

  audio.play().catch((err: unknown) => {
    const name = (err as { name?: string } | null)?.name
    if (!fromGesture && name === 'NotAllowedError') {
      // Browser blocked autoplay before first gesture — cancel immediately so we don't download 10-29 MB blindly
      pendingTrackUrl = url
      abortAudioSilently(audio)
    }
    settle()
  })
}

function loadCurrentEntry(forcePlay: boolean) {
  const entry = history[historyIdx]
  if (!entry) return

  emitQueueAndMeta()

  const audio = getAudioElement()
  if (!audio) {
    markAudioSettled()
    return
  }

  if (audio.dataset.volInit !== '1') {
    applyInitialVolume(audio)
  }

  const url = entryUrl(entry)

  if (forcePlay) {
    userInteractedWithAudio = true
    initialAudioStarted = true
    audio.dataset.userPaused = '0'
    startAudioStream(audio, url, true)
    return
  }

  // Never fetch a 10-29 MB MP3 in the dark when muted, paused, or autoplay is known-blocked
  if (
    audio.volume <= 0 ||
    audio.dataset.userPaused === '1' ||
    isAutoplayKnownBlocked()
  ) {
    pendingTrackUrl = url
    abortAudioSilently(audio)
    markAudioSettled()
    return
  }

  startAudioStream(audio, url, false)
}

function resolveTrackByBaseName(rawName: string): MusicEntry | null {
  const cleanBase = rawName.trim().replace(/\.mp3$/i, '')
  if (!cleanBase) return null
  const lower = cleanBase.toLowerCase()

  const myMatch = myMusicFiles.find(
    (f) => f.replace(/\.mp3$/i, '').toLowerCase() === lower
  )
  if (myMatch) {
    return { file: myMatch, folder: myMusicDirectory, isMyMusic: true }
  }

  const musicMatch = musicFiles.find(
    (f) => f.replace(/\.mp3$/i, '').toLowerCase() === lower
  )
  if (musicMatch) {
    return { file: musicMatch, folder: musicDirectory, isMyMusic: false }
  }

  return { file: `${cleanBase}.mp3`, folder: musicDirectory, isMyMusic: false }
}

export function musicPrepareQueue(): void {
  if (history.length > 0 && historyIdx >= 0) {
    emitQueueAndMeta()
    return
  }
  const first = pickRandomEntry()
  history.push(first)
  historyIdx = 0
  queuedNext = pickRandomEntry(first.file)
  emitQueueAndMeta()
}

export function musicStartInitialAudio(): void {
  if (userInteractedWithAudio || initialAudioStarted) {
    markAudioSettled()
    return
  }
  initialAudioStarted = true
  musicPrepareQueue()
  loadCurrentEntry(false)
}

export function musicUnlockFromGesture(): boolean {
  const audio = getAudioElement()
  if (!audio) return false
  if (audio.dataset.volInit !== '1') {
    applyInitialVolume(audio)
  }
  if (audio.dataset.userPaused === '1' || audio.volume <= 0) {
    return false
  }

  if (pendingTrackUrl && !audio.getAttribute('src')) {
    userInteractedWithAudio = true
    initialAudioStarted = true
    const url = pendingTrackUrl
    startAudioStream(audio, url, true)
    return true
  }

  if (!initialAudioStarted) {
    userInteractedWithAudio = true
    initialAudioStarted = true
    musicPrepareQueue()
    const entry = history[historyIdx]
    if (entry) {
      startAudioStream(audio, entryUrl(entry), true)
      return true
    }
  }

  if (audio.paused && audio.getAttribute('src')) {
    audio.play().catch(() => {})
    return true
  }

  return !audio.paused
}

export function musicForceDefaultTrack(
  rawTrackName: string,
  forceKey: string
): void {
  if (!rawTrackName?.trim()) return
  if (lastForcedKey === forceKey) return

  const entry = resolveTrackByBaseName(rawTrackName)
  if (!entry) return

  lastForcedKey = forceKey
  userInteractedWithAudio = true
  initialAudioStarted = true
  history.length = 0
  history.push(entry)
  historyIdx = 0
  queuedNext = pickRandomEntry(entry.file)
  loadCurrentEntry(false)
}

export function musicInit(): void {
  musicPrepareQueue()
  musicStartInitialAudio()
}

export function musicNext(forcePlay = false): void {
  if (forcePlay) {
    userInteractedWithAudio = true
    initialAudioStarted = true
  }
  if (historyIdx < history.length - 1) {
    historyIdx += 1
    if (historyIdx === history.length - 1 && !queuedNext) {
      queuedNext = pickRandomEntry(history[historyIdx].file)
    }
    loadCurrentEntry(forcePlay)
    return
  }

  const next = queuedNext ?? pickRandomEntry(history[historyIdx]?.file)
  history.push(next)
  if (history.length > 40) {
    history.shift()
  }
  historyIdx = history.length - 1
  queuedNext = pickRandomEntry(next.file)
  loadCurrentEntry(forcePlay)
}

export function musicPrev(restartIfElapsed = true): void {
  userInteractedWithAudio = true
  initialAudioStarted = true
  const audio = getAudioElement()
  if (restartIfElapsed && audio && audio.currentTime > 3) {
    audio.currentTime = 0
    if (audio.paused) {
      audio.dataset.userPaused = '0'
      audio.play().catch(() => {})
    }
    return
  }

  if (historyIdx > 0) {
    historyIdx -= 1
    loadCurrentEntry(true)
    return
  }

  if (audio) {
    audio.currentTime = 0
    audio.dataset.userPaused = '0'
    if (!audio.getAttribute('src')) {
      musicPrepareQueue()
      const entry = history[historyIdx]
      if (entry) {
        startAudioStream(audio, entryUrl(entry), true)
        return
      }
    }
    audio.play().catch(() => {})
  }
}

export function musicTogglePlay(): void {
  userInteractedWithAudio = true
  initialAudioStarted = true
  const audio = getAudioElement()
  if (!audio) return
  if (audio.paused) {
    audio.dataset.userPaused = '0'
    if (!audio.getAttribute('src')) {
      musicPrepareQueue()
      const entry = history[historyIdx]
      const url = pendingTrackUrl ?? (entry ? entryUrl(entry) : null)
      if (url) {
        startAudioStream(audio, url, true)
        return
      }
    }
    audio.play().catch(() => {})
    markAudioSettled()
  } else {
    audio.dataset.userPaused = '1'
    audio.pause()
  }
}

export function musicSeek(seconds: number): void {
  userInteractedWithAudio = true
  const audio = getAudioElement()
  if (!audio || !Number.isFinite(seconds)) return
  audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || seconds))
}

export function musicSetVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(1, vol))
  const audio = getAudioElement()
  if (audio) {
    audio.dataset.volInit = '1'
    audio.volume = clamped
    if (clamped > 0) {
      userInteractedWithAudio = true
      if (
        pendingTrackUrl &&
        !audio.getAttribute('src') &&
        audio.dataset.userPaused !== '1'
      ) {
        initialAudioStarted = true
        startAudioStream(audio, pendingTrackUrl, true)
      }
    }
  }
  localStorage.setItem('savedVolume', String(clamped))
}
