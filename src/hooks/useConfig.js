import { useCallback, useEffect, useRef, useState } from 'react'
import { loadConfig, saveConfig, defaultConfig, STORAGE_KEY, normalizeConfig } from '../lib/config.js'

/**
 * Single source of truth for the dashboard. Everything lives in localStorage,
 * there is no backend and no network write anywhere in this app.
 */
export function useConfig() {
  const [config, setConfig] = useState(loadConfig)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    saveConfig(config)
  }, [config])

  // Keep a second tab or a second window on the same TV in sync.
  useEffect(() => {
    function onStorage(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      try {
        setConfig(normalizeConfig(JSON.parse(event.newValue)))
      } catch {
        /* ignore malformed writes from elsewhere */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((section, patch) => {
    setConfig((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }))
  }, [])

  const setLinks = useCallback((updater) => {
    setConfig((prev) => ({
      ...prev,
      links: typeof updater === 'function' ? updater(prev.links) : updater,
    }))
  }, [])

  const replaceAll = useCallback((next) => setConfig(next), [])

  const reset = useCallback(() => setConfig(defaultConfig()), [])

  return { config, update, setLinks, replaceAll, reset }
}
