import { useEffect } from 'react'
import type { RefObject } from 'react'

export function usePopupDrag(
  popupRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    const popup = popupRef.current
    const header = headerRef.current
    if (!popup || !header) return

    let offsetX = 0, offsetY = 0, isDragging = false

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true
      offsetX = e.clientX - popup.offsetLeft
      offsetY = e.clientY - popup.offsetTop
      header.style.cursor = 'grabbing'
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      popup.style.top = `${e.clientY - offsetY}px`
      popup.style.left = `${e.clientX - offsetX}px`
    }
    const onMouseUp = () => {
      if (!isDragging) return
      isDragging = false
      header.style.cursor = 'grab'
      savePopupState(popup)
    }

    header.style.cursor = 'grab'
    header.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)

    return () => {
      header.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [])
}

export function savePopupState(popup: HTMLElement) {
  const id = popup.id
  if (!id) return
  const prev = JSON.parse(localStorage.getItem(`popupState-${id}`) || '{}')
  const isMinimized = popup.style.display === 'none'
  const state = {
    top: isMinimized ? prev.top : popup.offsetTop,
    left: isMinimized ? prev.left : popup.offsetLeft,
    width: isMinimized ? prev.width : popup.offsetWidth,
    height: isMinimized ? prev.height : popup.offsetHeight,
    minimized: isMinimized,
  }
  localStorage.setItem(`popupState-${id}`, JSON.stringify(state))
}

export function loadPopupState(popup: HTMLElement) {
  const saved = localStorage.getItem(`popupState-${popup.id}`)
  if (!saved) return
  const { top, left, width, height, minimized } = JSON.parse(saved)
  popup.style.top = `${top}px`
  popup.style.left = `${left}px`
  popup.style.width = `${width}px`
  popup.style.height = `${height}px`
  popup.style.display = minimized ? 'none' : 'block'
}