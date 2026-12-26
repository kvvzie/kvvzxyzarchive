import {
  dispatchFocusPopup,
  writePopupState,
  type PopupWindowState,
} from '../../lib/windowEvents'
import { isMobileViewport } from '../../lib/mobile'

let topPopupZ = 60

export function bringPopupToFront(popup: HTMLElement) {
  if (popup.classList.contains('always-on-top')) {
    popup.style.zIndex = '950'
    dispatchFocusPopup(popup.id)
    return
  }
  topPopupZ += 1
  if (topPopupZ > 900) {
    document
      .querySelectorAll<HTMLElement>('.popup:not(.always-on-top)')
      .forEach((p) => {
        p.style.zIndex = '50'
      })
    topPopupZ = 61
  }
  popup.style.zIndex = String(topPopupZ)
  dispatchFocusPopup(popup.id)
}

export function savePopupGeometry(
  popup: HTMLElement,
  id: string,
  state: PopupWindowState
) {
  if (popup.dataset.noSave === '1' || isMobileViewport()) return
  const isVisible = state === 'open' && popup.style.display !== 'none'
  const patch = isVisible
    ? {
        top: popup.offsetTop,
        left: popup.offsetLeft,
        width: popup.offsetWidth,
        height: popup.offsetHeight,
        minimized: false,
        closed: false,
      }
    : {
        minimized: state === 'minimized',
        closed: state === 'closed',
      }
  writePopupState(id, patch)
}
