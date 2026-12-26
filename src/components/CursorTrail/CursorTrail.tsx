import { useEffect } from 'react'
import { isTouchDevice } from '../../lib/mobile'
import './cursorTrail.css'

export default function CursorTrail() {
  useEffect(() => {
    if (isTouchDevice()) return

    const handler = (e: MouseEvent) => {
      const trail = document.createElement('div')
      trail.className = 'cursor-trail'
      trail.style.left = `${e.clientX}px`
      trail.style.top = `${e.clientY}px`
      // append to documentElement instead of body to escape flex stacking context
      document.documentElement.appendChild(trail)
      setTimeout(() => trail.remove(), 1200)
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  return null
}
