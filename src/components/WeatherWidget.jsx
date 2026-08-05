import { describeCode } from '../lib/weather.js'
import { WeatherIcon } from './Icons.jsx'

export function WeatherWidget({ settings, weather, onOpenSettings }) {
  if (!settings.enabled) return null

  const { data, error, loading } = weather

  if (!data) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-edge/70 bg-surface/50 px-4 py-2.5 text-sm text-faint">
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent/60" aria-hidden="true" />
        {error && !loading ? 'Weather unavailable' : 'Loading weather'}
      </div>
    )
  }

  const { label, icon } = describeCode(data.code)
  const stale = Date.now() - data.fetchedAt > 60 * 60 * 1000

  return (
    <button
      type="button"
      onClick={onOpenSettings}
      title={`${label}. Feels like ${data.feelsLike} degrees. Humidity ${data.humidity} percent. Wind ${data.wind} ${data.windUnit}.`}
      className="group flex items-center gap-4 rounded-2xl border border-edge/70 bg-surface/50 px-4 py-2.5 text-left transition hover:border-accent/60 hover:bg-surface-2/70 focus-visible:ring-focus"
    >
      <span className="text-accent-soft transition group-hover:text-accent">
        <WeatherIcon icon={icon} isDay={data.isDay} className="h-9 w-9" />
      </span>
      <span className="leading-tight">
        <span className="flex items-baseline gap-1.5">
          <span className="text-2xl font-light tabular-nums">{data.temperature}</span>
          <span className="text-sm text-muted">&deg;{data.unit}</span>
          {stale && <span className="text-[0.65rem] uppercase tracking-wider text-faint">cached</span>}
        </span>
        <span className="block text-xs text-muted">
          {label}
          <span className="text-faint">
            {'  '}
            {data.low}&deg; / {data.high}&deg;
          </span>
        </span>
      </span>
      <span className="sr-only">Open weather settings</span>
      <span className="ml-1 hidden text-xs text-faint sm:block">{settings.name}</span>
    </button>
  )
}
