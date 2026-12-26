export const MOBILE_BREAKPOINT = 768

export function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT
}

export function isTouchDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    (Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
      'ontouchstart' in window)
  )
}
