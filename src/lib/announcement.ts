export interface SiteAnnouncement {
  enabled: boolean
  revision: number
  code?: string
}

let latestAnnouncement: SiteAnnouncement | null = null

export function getLatestAnnouncement(): SiteAnnouncement | null {
  return latestAnnouncement
}

export function emitSiteAnnouncement(next: SiteAnnouncement): void {
  latestAnnouncement = next
  window.dispatchEvent(
    new CustomEvent<SiteAnnouncement>('site:announcement', { detail: next })
  )
}
