import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  dispatchClosePopup,
  dispatchMinimizeOthers,
  dispatchMinimizePopup,
  dispatchOpenContextMenu,
  dispatchStateChange,
  readPopupState,
  type PopupWindowState,
} from '../../lib/windowEvents'
import { isMobileViewport, MOBILE_BREAKPOINT } from '../../lib/mobile'
import { playSound } from '../../lib/sounds'
import { bringPopupToFront, savePopupGeometry } from './popupHelpers'
import './popup.css'

interface PopupProps {
  id: string
  title: string
  iconSrc: string
  exitSrc: string
  className?: string
  unclosable?: boolean
  alwaysOnTop?: boolean
  nonScalable?: boolean
  nonDraggable?: boolean
  backdrop?: ReactNode
  children: ReactNode
  popupRef?: RefObject<HTMLDivElement | null>
  noSave?: boolean
  ignoreSavedClosed?: boolean
  onClose?: () => void
  defaultPos?: {
    bottom?: string
    left?: string
    top?: string
    width?: string
    height?: string
  }
}

export default function Popup({
  id,
  title,
  iconSrc,
  exitSrc,
  className = '',
  unclosable = false,
  alwaysOnTop = false,
  nonScalable = false,
  nonDraggable = false,
  backdrop,
  onClose,
  noSave = false,
  ignoreSavedClosed = false,
  children,
  popupRef,
  defaultPos,
}: PopupProps) {
  const internalRef = useRef<HTMLDivElement>(null)
  const ref = popupRef ?? internalRef
  const stateRef = useRef<PopupWindowState>('open')
  const [isFocused, setIsFocused] = useState(false)
  const isAd = id.startsWith('ad-')

  const applyDefaultPos = useCallback(
    (popup: HTMLElement) => {
      if (!defaultPos) return
      popup.style.top = 'auto'
      popup.style.bottom = 'auto'
      popup.style.left = 'auto'
      if (defaultPos.bottom) {
        popup.style.bottom = defaultPos.bottom
      }
      if (defaultPos.top) {
        popup.style.top = defaultPos.top
      }
      if (defaultPos.left) popup.style.left = defaultPos.left
      if (defaultPos.width) popup.style.width = defaultPos.width
      if (defaultPos.height) popup.style.height = defaultPos.height
    },
    [defaultPos]
  )

  const clearInlinePos = useCallback((popup: HTMLElement) => {
    popup.style.top = ''
    popup.style.bottom = ''
    popup.style.left = ''
    popup.style.width = ''
    popup.style.height = ''
  }, [])

  const shortTitle = title.length > 14 ? title.slice(0, 14) + '…' : title

  const announce = useCallback(
    (state: 'open' | 'minimized') => {
      window.dispatchEvent(
        new CustomEvent('popup:register', {
          detail: { id, title: shortTitle, iconSrc, unclosable, state },
        })
      )
    },
    [id, shortTitle, iconSrc, unclosable]
  )

  // Keep latest callbacks/props in refs so window event listeners never use stale iconSrc/title closures
  const announceRef = useRef(announce)
  const applyDefaultPosRef = useRef(applyDefaultPos)
  const onCloseRef = useRef(onClose)
  const unclosableRef = useRef(unclosable)
  const noSaveRef = useRef(noSave)
  const ignoreSavedClosedRef = useRef(ignoreSavedClosed)

  useLayoutEffect(() => {
    announceRef.current = announce
    applyDefaultPosRef.current = applyDefaultPos
    onCloseRef.current = onClose
    unclosableRef.current = unclosable
    noSaveRef.current = noSave
    ignoreSavedClosedRef.current = ignoreSavedClosed
  })

  // Re-sync taskbar metadata whenever dynamic iconSrc, title, or unclosable updates
  useEffect(() => {
    if (stateRef.current !== 'closed') {
      announce(stateRef.current)
    }
  }, [announce])

  // Track active focus for authentic XP/Aero active vs inactive titlebar
  useEffect(() => {
    const onFocus = (e: Event) => {
      const focusedId = (e as CustomEvent<{ id: string | null }>).detail?.id
      setIsFocused(focusedId === id)
    }
    window.addEventListener('popup:focus', onFocus)
    return () => window.removeEventListener('popup:focus', onFocus)
  }, [id])

  // Synchronously apply initial geometry & visibility BEFORE first paint to eliminate CLS
  const applyViewportGeometry = useCallback(
    (popup: HTMLElement, mobile: boolean): PopupWindowState => {
      if (mobile && !isAd) {
        clearInlinePos(popup)
        const startOpen = id === 'kvvzxyzpopup' || id === 'globalNotice'
        const nextState: PopupWindowState = startOpen ? 'open' : 'minimized'
        stateRef.current = nextState
        popup.style.display = startOpen ? 'flex' : 'none'
        if (startOpen) {
          bringPopupToFront(popup)
        }
        return nextState
      }

      applyDefaultPosRef.current(popup)

      let initialState: PopupWindowState = 'open'
      if (!noSaveRef.current) {
        const saved = readPopupState(id)
        if (saved) {
          if (typeof saved.top === 'number') {
            popup.style.top = `${saved.top}px`
            popup.style.bottom = 'auto'
          }
          if (typeof saved.left === 'number') popup.style.left = `${saved.left}px`
          if (typeof saved.width === 'number' && saved.width > 0) {
            popup.style.width = `${saved.width}px`
          }
          if (typeof saved.height === 'number' && saved.height > 0) {
            popup.style.height = `${saved.height}px`
          }
          if (saved.closed && !ignoreSavedClosedRef.current) {
            initialState = 'closed'
          } else if (saved.minimized) {
            initialState = 'minimized'
          }
        }
      }

      stateRef.current = initialState
      popup.style.display = initialState === 'open' ? 'flex' : 'none'
      return initialState
    },
    [id, isAd, clearInlinePos]
  )

  useLayoutEffect(() => {
    const popup = ref.current
    if (!popup) return
    applyViewportGeometry(popup, isMobileViewport())
  }, [applyViewportGeometry, ref])

  // Mount: taskbar announcement + viewport breakpoint sync + lifecycle listeners
  useEffect(() => {
    const popup = ref.current
    if (!popup) return

    const syncAfterGeometry = (mobile: boolean, state: PopupWindowState) => {
      if (mobile && !isAd) {
        announceRef.current(state === 'open' ? 'open' : 'minimized')
        dispatchStateChange(id, state === 'open' ? 'open' : 'minimized')
        if (state === 'open' && id === 'kvvzxyzpopup') {
          dispatchMinimizeOthers(id)
        } else if (state !== 'open') {
          setIsFocused(false)
        }
        return
      }

      if (state === 'minimized') {
        setIsFocused(false)
      }
      if (state !== 'closed') {
        announceRef.current(state)
        dispatchStateChange(id, state)
      }
    }

    const initForViewport = (mobile: boolean) => {
      const nextState = applyViewportGeometry(popup, mobile)
      syncAfterGeometry(mobile, nextState)
    }

    // Geometry was already applied synchronously in useLayoutEffect; now announce state
    syncAfterGeometry(isMobileViewport(), stateRef.current)

    const announceIfRunning = () => {
      if (stateRef.current !== 'closed') {
        announceRef.current(stateRef.current)
      }
    }

    const t = setTimeout(announceIfRunning, 0)

    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)
    const onMqChange = (e: MediaQueryListEvent) => {
      initForViewport(e.matches)
    }
    mq.addEventListener('change', onMqChange)

    const onOpen = (e: Event) => {
      const targetId = (e as CustomEvent<{ id: string }>).detail?.id
      if (targetId !== id) return
      if (isMobileViewport() && !isAd) {
        clearInlinePos(popup)
        dispatchMinimizeOthers(id)
      }
      stateRef.current = 'open'
      popup.style.display = 'flex'
      announceRef.current('open')
      dispatchStateChange(id, 'open')
      bringPopupToFront(popup)
      savePopupGeometry(popup, id, 'open')
      playSound('windowOpen')
    }

    const onMinimize = (e: Event) => {
      const targetId = (e as CustomEvent<{ id: string }>).detail?.id
      if (targetId !== id) return
      if (stateRef.current === 'closed') return
      stateRef.current = 'minimized'
      popup.style.display = 'none'
      dispatchStateChange(id, 'minimized')
      savePopupGeometry(popup, id, 'minimized')
      setIsFocused(false)
      playSound('windowMinimize')
    }

    const onMinimizeOthers = (e: Event) => {
      const exceptId = (e as CustomEvent<{ exceptId: string }>).detail?.exceptId
      if (isAd || exceptId === id || stateRef.current !== 'open') return
      stateRef.current = 'minimized'
      popup.style.display = 'none'
      dispatchStateChange(id, 'minimized')
      setIsFocused(false)
    }

    const onCloseEvent = (e: Event) => {
      const targetId = (e as CustomEvent<{ id: string }>).detail?.id
      if (targetId !== id) return
      if (unclosableRef.current) {
        window.displayActionDenied?.()
        return
      }
      stateRef.current = 'closed'
      popup.style.display = 'none'
      window.dispatchEvent(new CustomEvent('popup:unregister', { detail: { id } }))
      dispatchStateChange(id, 'closed')
      savePopupGeometry(popup, id, 'closed')
      setIsFocused(false)
      playSound('windowClose')
      onCloseRef.current?.()
    }

    const resetSelf = () => {
      if (isAd) return
      localStorage.removeItem(`popupState-${id}`)
      if (isMobileViewport()) {
        initForViewport(true)
        return
      }
      applyDefaultPosRef.current(popup)
      stateRef.current = 'open'
      popup.style.display = 'flex'
      announceRef.current('open')
      dispatchStateChange(id, 'open')
      bringPopupToFront(popup)
    }

    const onReset = (e: Event) => {
      const targetId = (e as CustomEvent<{ id: string }>).detail?.id
      if (targetId === id) resetSelf()
    }

    const onResetAll = () => {
      resetSelf()
    }

    const onMinimizeAll = () => {
      if (isAd || stateRef.current !== 'open') return
      stateRef.current = 'minimized'
      popup.style.display = 'none'
      dispatchStateChange(id, 'minimized')
      savePopupGeometry(popup, id, 'minimized')
      setIsFocused(false)
    }

    const onOpenAll = () => {
      if (isAd) return
      if (isMobileViewport()) {
        const shouldOpen = id === 'kvvzxyzpopup'
        clearInlinePos(popup)
        stateRef.current = shouldOpen ? 'open' : 'minimized'
        popup.style.display = shouldOpen ? 'flex' : 'none'
        announceRef.current(shouldOpen ? 'open' : 'minimized')
        dispatchStateChange(id, shouldOpen ? 'open' : 'minimized')
        if (shouldOpen) bringPopupToFront(popup)
        else setIsFocused(false)
        return
      }
      stateRef.current = 'open'
      popup.style.display = 'flex'
      announceRef.current('open')
      dispatchStateChange(id, 'open')
      savePopupGeometry(popup, id, 'open')
    }

    window.addEventListener('popup:requestAll', announceIfRunning)
    window.addEventListener('popup:open', onOpen)
    window.addEventListener('popup:minimize', onMinimize)
    window.addEventListener('popup:minimizeOthers', onMinimizeOthers)
    window.addEventListener('popup:close', onCloseEvent)
    window.addEventListener('popup:reset', onReset)
    window.addEventListener('popup:resetAll', onResetAll)
    window.addEventListener('popup:minimizeAll', onMinimizeAll)
    window.addEventListener('popup:openAll', onOpenAll)

    return () => {
      clearTimeout(t)
      mq.removeEventListener('change', onMqChange)
      window.removeEventListener('popup:requestAll', announceIfRunning)
      window.removeEventListener('popup:open', onOpen)
      window.removeEventListener('popup:minimize', onMinimize)
      window.removeEventListener('popup:minimizeOthers', onMinimizeOthers)
      window.removeEventListener('popup:close', onCloseEvent)
      window.removeEventListener('popup:reset', onReset)
      window.removeEventListener('popup:resetAll', onResetAll)
      window.removeEventListener('popup:minimizeAll', onMinimizeAll)
      window.removeEventListener('popup:openAll', onOpenAll)
      window.dispatchEvent(new CustomEvent('popup:unregister', { detail: { id } }))
    }
  }, [id, isAd, clearInlinePos, applyViewportGeometry, ref])

  // Dragging with viewport clamping so header stays reachable (desktop only for system windows)
  useEffect(() => {
    const popup = ref.current
    if (!popup || nonDraggable) return

    const header = popup.querySelector('.popupHeader') as HTMLElement | null
    if (!header) return

    let offsetX = 0
    let offsetY = 0
    let isDragging = false
    header.style.cursor = 'grab'

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      if (isMobileViewport() && !isAd) return
      if ((e.target as HTMLElement).closest('button')) return
      isDragging = true
      offsetX = e.clientX - popup.offsetLeft
      offsetY = e.clientY - popup.offsetTop
      header.style.cursor = 'grabbing'
      bringPopupToFront(popup)
      e.preventDefault()
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      const w = popup.offsetWidth || 200
      const minY =
        popup.id === 'kvvzxyzpopup' ? Math.round((popup.offsetHeight || 0) / 2) : 0
      const maxY = window.innerHeight - 40 - 30 + minY
      const rawTop = e.clientY - offsetY
      const rawLeft = e.clientX - offsetX
      const clampedTop = Math.max(minY, Math.min(rawTop, maxY))
      const clampedLeft = Math.max(-(w - 60), Math.min(rawLeft, window.innerWidth - 60))
      popup.style.top = `${clampedTop}px`
      popup.style.left = `${clampedLeft}px`
      popup.style.bottom = 'auto'
    }

    const onMouseUp = () => {
      if (!isDragging) return
      isDragging = false
      header.style.cursor = 'grab'
      savePopupGeometry(popup, id, stateRef.current)
    }

    header.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    return () => {
      header.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [id, nonDraggable, isAd])

  // Persist resized dimensions for scalable popups
  useEffect(() => {
    const popup = ref.current
    if (!popup || nonScalable || noSave) return

    let lastW = popup.offsetWidth
    let lastH = popup.offsetHeight

    const onMouseUp = () => {
      if (isMobileViewport() || popup.style.display === 'none') return
      const w = popup.offsetWidth
      const h = popup.offsetHeight
      if (Math.abs(w - lastW) > 2 || Math.abs(h - lastH) > 2) {
        lastW = w
        lastH = h
        savePopupGeometry(popup, id, stateRef.current)
      }
    }

    popup.addEventListener('mouseup', onMouseUp)
    return () => popup.removeEventListener('mouseup', onMouseUp)
  }, [id, nonScalable, noSave])

  function handleMinimize(e: React.MouseEvent) {
    e.stopPropagation()
    dispatchMinimizePopup(id)
  }

  function handleClose(e: React.MouseEvent) {
    e.stopPropagation()
    dispatchClosePopup(id)
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    dispatchOpenContextMenu({
      x: e.clientX,
      y: e.clientY,
      targetType: 'popup',
      popupId: id,
      title,
      iconSrc,
      unclosable,
      state: stateRef.current,
    })
  }

  return (
    <div
      ref={ref}
      id={id}
      data-no-save={noSave ? '1' : '0'}
      onMouseDown={() => {
        const popup = ref.current
        if (!popup) return
        if (
          !nonScalable &&
          !isMobileViewport() &&
          popup.style.bottom &&
          popup.style.bottom !== 'auto'
        ) {
          popup.style.top = `${popup.offsetTop}px`
          popup.style.left = `${popup.offsetLeft}px`
          popup.style.bottom = 'auto'
        }
        bringPopupToFront(popup)
      }}
      className={`popup ${className} ${isFocused ? 'popup-focused' : ''} ${alwaysOnTop ? 'always-on-top' : ''} ${nonScalable ? 'non-scalable' : 'scalable'} ${unclosable ? 'unclosable' : ''} ${nonDraggable ? 'non-draggable' : 'draggable'}`}
    >
      <div
        className={`popupHeader ${className}`}
        onContextMenu={handleContextMenu}
      >
        <div className="popupHeaderLeft">
          <img
            className="popupIcon"
            src={iconSrc}
            width={20}
            height={20}
            alt={`${title} icon`}
          />
          <span className="popupHeaderTitle">{title}</span>
        </div>
        <div className="popupHeaderControls">
          {!isAd && (
            <button
              type="button"
              className="popupWinBtn popupMinBtn"
              onClick={handleMinimize}
              title={`Minimize ${title}`}
              aria-label={`Minimize ${title}`}
            >
              <span className="popupMinGlyph" />
            </button>
          )}
          <button
            type="button"
            className="popupWinBtn popupCloseBtn"
            onClick={handleClose}
            title={`Close ${title}`}
            aria-label={`Close ${title}`}
          >
            <img
              className="closeButton"
              src={exitSrc}
              width={19}
              height={19}
              alt="close popup"
            />
          </button>
        </div>
      </div>
      {backdrop ? (
        <div className="popupBody">
          <div
            className="popupBackdrop"
            aria-hidden="true"
          >
            {backdrop}
          </div>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  )
}
