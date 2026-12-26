interface Window {
  closePopup: (id: string) => void
  minimizePopup: (id: string) => void
  resetPopup: (id: string) => void
  displayActionDenied: () => void
  setVolume: (value: string) => void
  __setDiscHoverText: (html: string) => void
  ColorThief: new () => {
    getColor: (img: HTMLImageElement) => [number, number, number]
  }
}

declare module '*.webp' {
  const src: string
  export default src
}
declare module '*.gif' {
  const src: string
  export default src
}
declare module '*.cur' {
  const src: string
  export default src
}
declare module '*.mp4' {
  const src: string
  export default src
}
declare module '*.mp3' {
  const src: string
  export default src
}
declare module '*.wav' {
  const src: string
  export default src
}
declare module '*.ogg' {
  const src: string
  export default src
}
