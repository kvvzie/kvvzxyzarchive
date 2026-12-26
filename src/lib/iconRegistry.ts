const iconLoaders = import.meta.glob<string>(
  '../assets/images/icons/*/*_32x32.webp',
  { import: 'default' }
)

const canonicalToLoader = new Map<string, () => Promise<string>>()
const lowerToCanonical = new Map<string, string>()

for (const [path, loader] of Object.entries(iconLoaders)) {
  const match = path.match(/\/icons\/([^/]+)\/[^/]+_32x32\.webp$/)
  if (!match) continue
  const name = match[1]
  canonicalToLoader.set(name, loader)
  lowerToCanonical.set(name.toLowerCase(), name)
}

const ICON_ALIASES: Record<string, string> = {
  skull: 'KULO3',
}

export const SITE_ICON_NAMES: string[] = Array.from(
  canonicalToLoader.keys()
).sort((a, b) => a.localeCompare(b))

const resolvedCache = new Map<string, string>()

export async function loadSiteIcon(name?: string | null): Promise<string | null> {
  if (!name) return null
  const normalized = name.trim().toLowerCase()
  const aliased = ICON_ALIASES[normalized]?.toLowerCase() ?? normalized
  const canonical = lowerToCanonical.get(aliased)
  if (!canonical) return null
  const cached = resolvedCache.get(canonical)
  if (cached) return cached
  const loader = canonicalToLoader.get(canonical)
  if (!loader) return null
  const url = await loader()
  resolvedCache.set(canonical, url)
  return url
}

let allIconsPromise: Promise<Record<string, string>> | null = null

export function loadAllSiteIcons(): Promise<Record<string, string>> {
  if (allIconsPromise) return allIconsPromise
  allIconsPromise = Promise.all(
    SITE_ICON_NAMES.map(async (name) => {
      const url = await loadSiteIcon(name)
      return [name, url] as const
    })
  ).then((entries) => {
    const map: Record<string, string> = {}
    for (const [name, url] of entries) {
      if (url) map[name] = url
    }
    for (const [alias, target] of Object.entries(ICON_ALIASES)) {
      if (map[target]) map[alias] = map[target]
    }
    return map
  })
  return allIconsPromise
}
