import { useEffect, type RefObject } from 'react'

export function applyColorThiefGlow(img: HTMLImageElement) {
  if (img.dataset.glowBound === '1') return
  const CT = (window as unknown as { ColorThief?: new () => { getColor: (el: HTMLImageElement) => [number, number, number] } }).ColorThief
  if (!CT) return

  const bind = () => {
    if (img.dataset.glowBound === '1') return
    try {
      const thief = new CT()
      const [r, g, b] = thief.getColor(img)
      const rgba = `rgba(${r},${g},${b},0.8)`
      img.style.boxShadow = `0 0 25px 10px ${rgba}`
      requestAnimationFrame(() => {
        img.classList.add('glow-ready')
      })
      img.addEventListener('mouseover', () => {
        img.style.boxShadow = `0 0 50px 30px ${rgba}`
      })
      img.addEventListener('mouseout', () => {
        img.style.boxShadow = `0 0 25px 10px ${rgba}`
      })
      img.dataset.glowBound = '1'
    } catch {
      /* ignore cross-origin or incomplete image errors */
    }
  }

  if (img.complete && img.naturalWidth > 0) bind()
  else img.addEventListener('load', bind, { once: true })
}

export function useColorThiefContainer(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const run = () => {
      container.querySelectorAll<HTMLImageElement>('img.image-with-glow').forEach(applyColorThiefGlow)
    }

    run()
    // If deferred color-thief script finishes loading slightly after mount
    const timer = setTimeout(run, 300)
    return () => clearTimeout(timer)
  }, [containerRef])
}
