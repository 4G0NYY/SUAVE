export const CONFIG_VERSION = 1
export const STORAGE_KEY = 'suave.config'
export const APP_NAME = 'SUAVE'

let seq = 0
export function makeId(prefix = 'l') {
  seq += 1
  return `${prefix}${Date.now().toString(36)}${seq.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export const ACCENTS = [
  { id: 'violet', label: 'Blacklight violet', accent: '#a855f7', soft: '#c084fc', deep: '#7c3aed' },
  { id: 'indigo', label: 'Deep indigo', accent: '#818cf8', soft: '#a5b4fc', deep: '#4f46e5' },
  { id: 'magenta', label: 'Neon magenta', accent: '#e879f9', soft: '#f0abfc', deep: '#c026d3' },
  { id: 'plum', label: 'Muted plum', accent: '#9d7bb8', soft: '#c4a8d8', deep: '#6b4c85' },
  { id: 'cyan', label: 'Cold cyan', accent: '#22d3ee', soft: '#67e8f9', deep: '#0891b2' },
]

export const SEARCH_ENGINES = [
  { id: 'duckduckgo', label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
  { id: 'google', label: 'Google', url: 'https://www.google.com/search?q=%s' },
  { id: 'bing', label: 'Bing', url: 'https://www.bing.com/search?q=%s' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s' },
  { id: 'custom', label: 'Custom', url: '' },
]

export const TILE_SIZES = [
  { id: 'small', label: 'Small', min: 140 },
  { id: 'medium', label: 'Medium', min: 180 },
  { id: 'large', label: 'Large', min: 230 },
  { id: 'huge', label: 'Huge (across the room)', min: 290 },
]

function link(title, url, icon) {
  return { id: makeId(), title, url, icon: icon ?? { type: 'auto', value: '' } }
}

export function defaultConfig() {
  return {
    version: CONFIG_VERSION,
    profile: {
      name: '',
      greeting: 'welcome', // 'welcome' | 'timeOfDay' | 'none'
    },
    clock: {
      hour12: false,
      seconds: false,
      showDate: true,
      locale: '', // empty means follow the browser
    },
    weather: {
      enabled: true,
      name: 'Zurich',
      region: 'Switzerland',
      latitude: 47.3769,
      longitude: 8.5417,
      unit: 'celsius', // 'celsius' | 'fahrenheit'
    },
    search: {
      enabled: true,
      engine: 'duckduckgo',
      customUrl: '',
    },
    appearance: {
      accent: 'violet',
      glow: true,
      tileSize: 'medium',
      showLabels: true,
    },
    links: [
      link('CrimsonHaven', '', { type: 'emoji', value: '🩸' }),
      link('Netflix', 'https://www.netflix.com'),
      link('Disney+', 'https://www.disneyplus.com'),
      link('Prime Video', 'https://www.primevideo.com'),
      link('YouTube', 'https://www.youtube.com'),
      link('Twitch', 'https://www.twitch.tv'),
      link('Spotify', 'https://open.spotify.com'),
      link('Plex', 'https://app.plex.tv'),
    ],
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function mergeSection(base, incoming) {
  if (!isObj(incoming)) return base
  const out = { ...base }
  for (const key of Object.keys(base)) {
    const val = incoming[key]
    if (val === undefined || val === null) continue
    if (isObj(base[key])) out[key] = mergeSection(base[key], val)
    else if (typeof val === typeof base[key]) out[key] = val
  }
  return out
}

export function sanitizeLink(raw) {
  if (!isObj(raw)) return null
  const title = String(raw.title ?? '').slice(0, 60).trim()
  const url = String(raw.url ?? '').slice(0, 2000).trim()
  if (!title && !url) return null
  const iconRaw = isObj(raw.icon) ? raw.icon : {}
  const type = ['auto', 'emoji', 'url', 'letter'].includes(iconRaw.type) ? iconRaw.type : 'auto'
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : makeId(),
    title: title || url,
    url,
    icon: { type, value: String(iconRaw.value ?? '').slice(0, 2000) },
  }
}

/** Merge unknown input onto the defaults so a partial or older file still loads. */
export function normalizeConfig(raw) {
  const base = defaultConfig()
  if (!isObj(raw)) return base

  const merged = {
    version: CONFIG_VERSION,
    profile: mergeSection(base.profile, raw.profile),
    clock: mergeSection(base.clock, raw.clock),
    weather: mergeSection(base.weather, raw.weather),
    search: mergeSection(base.search, raw.search),
    appearance: mergeSection(base.appearance, raw.appearance),
    links: Array.isArray(raw.links)
      ? raw.links.map(sanitizeLink).filter(Boolean).slice(0, 60)
      : base.links,
  }

  if (!['welcome', 'timeOfDay', 'none'].includes(merged.profile.greeting)) {
    merged.profile.greeting = 'welcome'
  }
  if (!ACCENTS.some((a) => a.id === merged.appearance.accent)) merged.appearance.accent = 'violet'
  if (!TILE_SIZES.some((t) => t.id === merged.appearance.tileSize)) merged.appearance.tileSize = 'medium'
  if (!SEARCH_ENGINES.some((e) => e.id === merged.search.engine)) merged.search.engine = 'duckduckgo'
  if (merged.weather.unit !== 'fahrenheit') merged.weather.unit = 'celsius'
  merged.weather.latitude = Number(merged.weather.latitude) || 0
  merged.weather.longitude = Number(merged.weather.longitude) || 0

  return merged
}

export function loadConfig() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultConfig()
    return normalizeConfig(JSON.parse(raw))
  } catch {
    return defaultConfig()
  }
}

export function saveConfig(config) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    return true
  } catch {
    return false
  }
}

export function exportConfig(config) {
  return JSON.stringify({ app: APP_NAME, exportedAt: new Date().toISOString(), config }, null, 2)
}

/** Accepts either a full export envelope or a bare config object. */
export function parseImport(text) {
  const parsed = JSON.parse(text)
  const candidate = isObj(parsed) && isObj(parsed.config) ? parsed.config : parsed
  return normalizeConfig(candidate)
}

export function searchUrlFor(search, query) {
  const engine = SEARCH_ENGINES.find((e) => e.id === search.engine) ?? SEARCH_ENGINES[0]
  const template = engine.id === 'custom' ? search.customUrl : engine.url
  if (!template) return null
  const encoded = encodeURIComponent(query)
  return template.includes('%s') ? template.replace(/%s/g, encoded) : template + encoded
}

/** Adds a scheme when the user typed a bare host, so tiles always open. */
export function normalizeUrl(url) {
  const trimmed = (url ?? '').trim()
  if (!trimmed) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function hostOf(url) {
  try {
    return new URL(normalizeUrl(url)).hostname
  } catch {
    return ''
  }
}
