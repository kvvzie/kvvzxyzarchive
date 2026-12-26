export type PopupWindowState = 'open' | 'minimized' | 'closed'

export interface TaskbarEntry {
  id: string
  title: string
  iconSrc: string
  unclosable: boolean
  state: 'open' | 'minimized'
}

export interface ContextMenuPayload {
  x: number
  y: number
  targetType: 'popup' | 'taskbar' | 'desktop' | 'desktop-icon'
  popupId?: string
  title?: string
  iconSrc?: string
  unclosable?: boolean
  state?: PopupWindowState
}

export interface SavedPopupState {
  top?: number
  left?: number
  width?: number
  height?: number
  minimized?: boolean
  closed?: boolean
}

export function readPopupState(id: string): SavedPopupState | null {
  try {
    const raw = localStorage.getItem(`popupState-${id}`)
    if (!raw) return null
    return JSON.parse(raw) as SavedPopupState
  } catch {
    localStorage.removeItem(`popupState-${id}`)
    return null
  }
}

export function writePopupState(id: string, patch: SavedPopupState): void {
  const prev = readPopupState(id) ?? {}
  localStorage.setItem(`popupState-${id}`, JSON.stringify({ ...prev, ...patch }))
}

export function dispatchOpenPopup(id: string): void {
  window.dispatchEvent(new CustomEvent('popup:open', { detail: { id } }))
}

export function dispatchMinimizePopup(id: string): void {
  window.dispatchEvent(new CustomEvent('popup:minimize', { detail: { id } }))
}

export function dispatchClosePopup(id: string): void {
  window.dispatchEvent(new CustomEvent('popup:close', { detail: { id } }))
}

export function dispatchResetPopup(id: string): void {
  window.dispatchEvent(new CustomEvent('popup:reset', { detail: { id } }))
}

export function dispatchResetAllPopups(): void {
  window.dispatchEvent(new CustomEvent('popup:resetAll'))
}

export function dispatchMinimizeAllPopups(): void {
  window.dispatchEvent(new CustomEvent('popup:minimizeAll'))
}

export function dispatchMinimizeOthers(exceptId: string): void {
  window.dispatchEvent(
    new CustomEvent('popup:minimizeOthers', { detail: { exceptId } })
  )
}

export function dispatchOpenAllPopups(): void {
  window.dispatchEvent(new CustomEvent('popup:openAll'))
}

export function dispatchFocusPopup(id: string | null): void {
  window.dispatchEvent(new CustomEvent('popup:focus', { detail: { id } }))
}

export function dispatchStateChange(id: string, state: PopupWindowState): void {
  window.dispatchEvent(new CustomEvent('popup:stateChange', { detail: { id, state } }))
}

export function dispatchOpenContextMenu(payload: ContextMenuPayload): void {
  window.dispatchEvent(new CustomEvent('contextmenu:open', { detail: payload }))
}
