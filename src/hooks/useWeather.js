import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchWeather, readCache, writeCache, REFRESH_MS } from '../lib/weather.js'

/**
 * Open-Meteo needs no key and no account, so the whole widget stays inside
 * the browser. The last good reading is cached, which means a dropped
 * connection shows slightly stale numbers instead of an empty box.
 */
export function useWeather(settings) {
  const { enabled, latitude, longitude, unit } = settings
  const key = `${latitude.toFixed(3)},${longitude.toFixed(3)},${unit}`

  const [data, setData] = useState(() => (enabled ? readCache(key) : null))
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const abortRef = useRef(null)

  const load = useCallback(async () => {
    if (!enabled) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setLoading(true)
    try {
      const next = await fetchWeather({ latitude, longitude, unit }, controller.signal)
      setData(next)
      setError(null)
      writeCache(key, next)
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Weather unavailable')
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [enabled, latitude, longitude, unit, key])

  useEffect(() => {
    if (!enabled) {
      setData(null)
      setError(null)
      return
    }
    const cached = readCache(key)
    setData(cached)
    if (!cached || Date.now() - cached.fetchedAt > REFRESH_MS) load()

    const timer = window.setInterval(load, REFRESH_MS)
    function onFocus() {
      if (document.visibilityState === 'visible') load()
    }
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onFocus)
      abortRef.current?.abort()
    }
  }, [enabled, key, load])

  return { data, error, loading, refresh: load }
}
