import { useEffect, useState } from 'react'

/**
 * The hour of day, updated on the hour. The dashboard runs for weeks at a
 * time, so a greeting computed once at load would go stale before midnight.
 */
export function useHour() {
  const [hour, setHour] = useState(() => new Date().getHours())

  useEffect(() => {
    let timer

    function schedule() {
      const now = new Date()
      const next = new Date(now)
      // setMinutes handles the odd half hour and quarter hour zones correctly.
      next.setMinutes(60, 0, 0)
      timer = window.setTimeout(() => {
        setHour(new Date().getHours())
        schedule()
      }, next.getTime() - now.getTime() + 50)
    }

    schedule()

    function onVisible() {
      if (document.visibilityState === 'visible') setHour(new Date().getHours())
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return hour
}

/**
 * Ticks on the minute or the second. Re-aligns to the wall clock after every
 * tick so the display never drifts, even when the machine wakes from sleep.
 */
export function useNow(withSeconds) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer
    const step = withSeconds ? 1000 : 60000

    function schedule() {
      const delay = step - (Date.now() % step)
      timer = window.setTimeout(() => {
        setNow(new Date())
        schedule()
      }, delay + 20)
    }

    setNow(new Date())
    schedule()

    function onVisible() {
      if (document.visibilityState === 'visible') {
        setNow(new Date())
        window.clearTimeout(timer)
        schedule()
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [withSeconds])

  return now
}
