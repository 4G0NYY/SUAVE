import { useMemo } from 'react'
import { useNow } from '../hooks/useNow.js'

export function Clock({ settings }) {
  const now = useNow(settings.seconds)
  const locale = settings.locale || undefined

  const time = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      ...(settings.seconds ? { second: '2-digit' } : {}),
      // hourCycle rather than hour12:false, which some locales render as 24:00 at midnight.
      ...(settings.hour12 ? { hour12: true } : { hourCycle: 'h23' }),
    })
    const parts = fmt.formatToParts(now)
    const pick = (type) => parts.find((p) => p.type === type)?.value ?? ''
    return {
      hour: pick('hour'),
      minute: pick('minute'),
      second: pick('second'),
      period: pick('dayPeriod'),
    }
  }, [now, locale, settings.seconds, settings.hour12])

  const date = useMemo(() => {
    if (!settings.showDate) return ''
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now)
  }, [now, locale, settings.showDate])

  return (
    <div className="select-none text-center">
      <div className="flex items-end justify-center gap-2 font-display leading-none">
        <span className="glow-text text-[clamp(4rem,15vw,11rem)] font-extralight tracking-[-0.04em] tabular-nums">
          {time.hour}
          <span className="mx-[0.04em] text-accent/70">:</span>
          {time.minute}
        </span>
        {(time.second || time.period) && (
          <span className="mb-[clamp(0.7rem,2.4vw,2.1rem)] flex flex-col items-start gap-1">
            {time.second && (
              <span className="text-[clamp(1rem,2.6vw,2rem)] font-light tabular-nums text-accent-soft/80">
                {time.second}
              </span>
            )}
            {time.period && (
              <span className="text-[clamp(0.7rem,1.4vw,1.1rem)] font-medium uppercase tracking-[0.25em] text-muted">
                {time.period}
              </span>
            )}
          </span>
        )}
      </div>
      {date && (
        <p className="mt-3 text-[clamp(0.85rem,1.5vw,1.35rem)] font-light tracking-[0.22em] text-muted uppercase">
          {date}
        </p>
      )}
    </div>
  )
}
