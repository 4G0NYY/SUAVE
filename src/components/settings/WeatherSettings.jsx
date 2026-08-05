import { useEffect, useRef, useState } from 'react'
import { searchPlaces } from '../../lib/weather.js'
import { Button, Field, SectionTitle, Select, TextInput, Toggle } from '../Controls.jsx'
import { CheckIcon, SearchIcon } from '../Icons.jsx'

export function WeatherSettings({ settings, update }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle')
  const abortRef = useRef(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  async function runSearch(event) {
    event?.preventDefault()
    if (query.trim().length < 2) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setStatus('loading')
    try {
      const found = await searchPlaces(query, controller.signal)
      setResults(found)
      setStatus(found.length ? 'done' : 'empty')
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('error')
    }
  }

  function pick(place) {
    update('weather', {
      name: place.name,
      region: place.region,
      latitude: place.latitude,
      longitude: place.longitude,
    })
    setResults([])
    setQuery('')
    setStatus('idle')
  }

  function useDeviceLocation() {
    if (!navigator.geolocation) {
      setStatus('nogeo')
      return
    }
    setStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('weather', {
          name: 'Current location',
          region: '',
          latitude: Number(pos.coords.latitude.toFixed(3)),
          longitude: Number(pos.coords.longitude.toFixed(3)),
        })
        setStatus('idle')
      },
      () => setStatus('denied'),
      { timeout: 10000, maximumAge: 600000 },
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Weather"
        description="Powered by Open-Meteo. No account, no API key, no data sent anywhere except the coordinates you pick here."
      />

      <Toggle
        checked={settings.enabled}
        onChange={(v) => update('weather', { enabled: v })}
        label="Show weather"
        hint="Refreshes every 15 minutes and whenever the screen wakes up."
      />

      <div className="rounded-2xl border border-edge bg-abyss/40 p-4">
        <p className="text-sm text-muted">Current location</p>
        <p className="mt-1 text-lg font-medium">
          {settings.name}
          {settings.region && <span className="text-muted"> ({settings.region})</span>}
        </p>
        <p className="mt-0.5 text-xs text-faint tabular-nums">
          {settings.latitude.toFixed(3)}, {settings.longitude.toFixed(3)}
        </p>
      </div>

      <form onSubmit={runSearch}>
        <Field label="Change location" hint="Type a town or city, then pick the right match.">
          <div className="flex gap-2">
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Lucerne"
              autoComplete="off"
            />
            <Button variant="primary" onClick={runSearch} disabled={query.trim().length < 2}>
              <SearchIcon className="h-4 w-4" />
              Find
            </Button>
          </div>
        </Field>
      </form>

      {status === 'loading' && <p className="text-sm text-muted">Searching.</p>}
      {status === 'empty' && <p className="text-sm text-muted">Nothing found for that name.</p>}
      {status === 'error' && <p className="text-sm text-rose-300">Lookup failed. Check the connection.</p>}
      {status === 'denied' && <p className="text-sm text-rose-300">Location permission was denied.</p>}
      {status === 'nogeo' && <p className="text-sm text-rose-300">This browser has no location support.</p>}
      {status === 'locating' && <p className="text-sm text-muted">Asking the browser for a position.</p>}

      {results.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => pick(place)}
                className="group flex w-full items-center justify-between gap-3 rounded-xl border border-edge bg-abyss/50 px-3.5 py-2.5 text-left text-sm outline-none transition hover:border-accent/60 hover:bg-surface-2 focus-visible:ring-focus"
              >
                <span>
                  <span className="font-medium">{place.name}</span>
                  <span className="block text-xs text-faint">{place.region}</span>
                </span>
                <CheckIcon className="h-4 w-4 text-accent-soft opacity-0 transition group-hover:opacity-100" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Units">
          <Select
            value={settings.unit}
            onChange={(e) => update('weather', { unit: e.target.value })}
          >
            <option value="celsius">Celsius and km/h</option>
            <option value="fahrenheit">Fahrenheit and mph</option>
          </Select>
        </Field>
        <div className="flex items-end">
          <Button onClick={useDeviceLocation} className="w-full">
            Use this device location
          </Button>
        </div>
      </div>
    </div>
  )
}
