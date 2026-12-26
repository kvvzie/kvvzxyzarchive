export {}

declare global {
  interface Window {
    displayActionDenied: () => void
    minimizePopup: (id: string) => void
    closePopup: (id: string) => void
    resetPopup: (id: string) => void
    setVolume: (value: string) => void
  }
}
