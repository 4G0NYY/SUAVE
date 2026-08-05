const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast'
const GEOCODE_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search'

export const WEATHER_CACHE_KEY = 'suave.weather.cache'
export const REFRESH_MS = 15 * 60 * 1000

/** WMO weather interpretation codes, condensed to what a dashboard needs. */
const CODES = {
  0: { label: 'Clear', icon: 'clear' },
  1: { label: 'Mostly clear', icon: 'clear' },
  2: { label: 'Partly cloudy', icon: 'partly' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Fog', icon: 'fog' },
  48: { label: 'Rime fog', icon: 'fog' },
  51: { label: 'Light drizzle', icon: 'drizzle' },
  53: { label: 'Drizzle', icon: 'drizzle' },
  55: { label: 'Heavy drizzle', icon: 'drizzle' },
  56: { label: 'Freezing drizzle', icon: 'sleet' },
  57: { label: 'Freezing drizzle', icon: 'sleet' },
  61: { label: 'Light rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain' },
  66: { label: 'Freezing rain', icon: 'sleet' },
  67: { label: 'Freezing rain', icon: 'sleet' },
  71: { label: 'Light snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy snow', icon: 'snow' },
  77: { label: 'Snow grains', icon: 'snow' },
  80: { label: 'Rain showers', icon: 'rain' },
  81: { label: 'Rain showers', icon: 'rain' },
  82: { label: 'Violent showers', icon: 'rain' },
  85: { label: 'Snow showers', icon: 'snow' },
  86: { label: 'Snow showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'thunder' },
  96: { label: 'Storm with hail', icon: 'thunder' },
  99: { label: 'Storm with hail', icon: 'thunder' },
}

export function describeCode(code) {
  return CODES[code] ?? { label: 'Unknown', icon: 'cloud' }
}

export async function fetchWeather({ latitude, longitude, unit }, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min',
    forecast_days: '1',
    timezone: 'auto',
    temperature_unit: unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',
    wind_speed_unit: unit === 'fahrenheit' ? 'mph' : 'kmh',
  })

  const res = await fetch(`${FORECAST_ENDPOINT}?${params}`, { signal })
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`)
  const data = await res.json()
  const cur = data.current ?? {}
  const daily = data.daily ?? {}

  return {
    temperature: Math.round(cur.temperature_2m ?? 0),
    feelsLike: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
    code: cur.weather_code ?? 3,
    isDay: cur.is_day !== 0,
    humidity: Math.round(cur.relative_humidity_2m ?? 0),
    wind: Math.round(cur.wind_speed_10m ?? 0),
    windUnit: unit === 'fahrenheit' ? 'mph' : 'km/h',
    high: Math.round(daily.temperature_2m_max?.[0] ?? cur.temperature_2m ?? 0),
    low: Math.round(daily.temperature_2m_min?.[0] ?? cur.temperature_2m ?? 0),
    unit: unit === 'fahrenheit' ? 'F' : 'C',
    fetchedAt: Date.now(),
  }
}

export async function searchPlaces(query, signal) {
  const q = query.trim()
  if (q.length < 2) return []
  const params = new URLSearchParams({ name: q, count: '8', language: 'en', format: 'json' })
  const res = await fetch(`${GEOCODE_ENDPOINT}?${params}`, { signal })
  if (!res.ok) throw new Error(`Place lookup failed (${res.status})`)
  const data = await res.json()
  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    region: [r.admin1, r.country].filter(Boolean).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}

export function readCache(key) {
  try {
    const raw = window.localStorage.getItem(WEATHER_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed.key === key ? parsed.data : null
  } catch {
    return null
  }
}

export function writeCache(key, data) {
  try {
    window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ key, data }))
  } catch {
    /* storage full or blocked, the widget still works without a cache */
  }
}
