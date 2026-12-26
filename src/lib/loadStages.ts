// Coordinates event-driven startup stages so critical UI paints first,
// audio establishes its initial buffer (or skips in 0ms when blocked/muted),
// background video starts right after without competing, and idle preloading
// never saturates bandwidth during active media fetches or 150ms route debounce.

let heroResolved = false
const heroWaiters = new Set<() => void>()

let audioSettled = false
const audioWaiters = new Set<() => void>()

let videoPendingCount = 0

export const prefetchedUrls = new Set<string>()

export function markHeroReady(): void {
  if (heroResolved) return
  heroResolved = true
  heroWaiters.forEach((fn) => fn())
  heroWaiters.clear()
}

export function waitForHeroReady(fallbackMs = 350): Promise<void> {
  if (heroResolved) return Promise.resolve()
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.clearTimeout(timer)
      heroWaiters.delete(finish)
      resolve()
    }
    const timer = window.setTimeout(finish, fallbackMs)
    heroWaiters.add(finish)
  })
}

export function markAudioSettled(): void {
  if (audioSettled) return
  audioSettled = true
  audioWaiters.forEach((fn) => fn())
  audioWaiters.clear()
}

export function waitForAudioSettled(capMs = 300): Promise<void> {
  if (audioSettled) return Promise.resolve()
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.clearTimeout(timer)
      audioWaiters.delete(finish)
      resolve()
    }
    const timer = window.setTimeout(finish, capMs)
    audioWaiters.add(finish)
  })
}

export function setVideoPending(pending: boolean): void {
  const prev = videoPendingCount > 0
  if (pending) {
    videoPendingCount += 1
  } else {
    videoPendingCount = Math.max(0, videoPendingCount - 1)
  }
  const next = videoPendingCount > 0
  if (prev !== next) {
    window.dispatchEvent(new Event('bg:videoPendingChange'))
  }
}

export function isVideoPending(): boolean {
  return videoPendingCount > 0
}

export function prefetchImageOnce(src: string): Promise<void> {
  if (!src || prefetchedUrls.has(src)) return Promise.resolve()
  prefetchedUrls.add(src)
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    const done = () => resolve()
    img.onload = done
    img.onerror = done
    img.src = src
  })
}
