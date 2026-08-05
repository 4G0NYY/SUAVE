import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useConfig } from './hooks/useConfig.js'
import { useHour } from './hooks/useNow.js'
import { useWeather } from './hooks/useWeather.js'
import { ACCENTS, normalizeUrl } from './lib/config.js'
import { Clock } from './components/Clock.jsx'
import { WeatherWidget } from './components/WeatherWidget.jsx'
import { SearchBar } from './components/SearchBar.jsx'
import { LinkGrid } from './components/LinkGrid.jsx'
import { SettingsPanel } from './components/SettingsPanel.jsx'
import { GearIcon } from './components/Icons.jsx'

function greetingFor(style, name, hour) {
  if (style === 'none') return ''
  const stem =
    style === 'timeOfDay'
      ? hour < 5
        ? 'Still up'
        : hour < 12
          ? 'Good morning'
          : hour < 18
            ? 'Good afternoon'
            : 'Good evening'
      : 'Welcome back'
  return name ? `${stem}, ${name}` : stem
}

function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  )
}

export default function App() {
  const store = useConfig()
  const { config } = store
  const weather = useWeather(config.weather)
  const hour = useHour()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState('general')
  const [highlightLinkId, setHighlightLinkId] = useState(null)

  const searchRef = useRef(null)
  const gridRef = useRef(null)

  const accent = useMemo(
    () => ACCENTS.find((a) => a.id === config.appearance.accent) ?? ACCENTS[0],
    [config.appearance.accent],
  )

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-accent', accent.accent)
    root.style.setProperty('--color-accent-soft', accent.soft)
    root.style.setProperty('--color-accent-deep', accent.deep)
  }, [accent])

  const openSettings = useCallback((tab = 'general', linkId = null) => {
    setSettingsTab(tab)
    setHighlightLinkId(linkId)
    setSettingsOpen(true)
  }, [])

  const configureLink = useCallback((id) => openSettings('links', id), [openSettings])

  useEffect(() => {
    function onKey(event) {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      if (settingsOpen) return

      if (isTyping(event.target)) return

      if (event.key === '/') {
        if (!config.search.enabled) return
        event.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (event.key === 's' || event.key === 'S' || event.key === ',') {
        event.preventDefault()
        openSettings('general')
        return
      }

      if (/^[1-9]$/.test(event.key)) {
        const link = config.links[Number(event.key) - 1]
        if (!link) return
        const href = normalizeUrl(link.url)
        event.preventDefault()
        if (href) window.location.href = href
        else configureLink(link.id)
        return
      }

      // Any arrow key drops focus into the tile wall, unless it is already there
      // and the grid is busy moving between tiles.
      if (event.key.startsWith('Arrow') && !gridRef.current?.holdsFocus()) {
        event.preventDefault()
        gridRef.current?.focusFirst()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [settingsOpen, config.search.enabled, config.links, openSettings, configureLink])

  const greeting = greetingFor(config.profile.greeting, config.profile.name, hour)

  return (
    <div className="relative flex min-h-full flex-col">
      {config.appearance.glow && <Backdrop />}

      <div className="relative mx-auto flex w-full max-w-[110rem] flex-1 flex-col gap-8 px-5 py-6 sm:gap-10 sm:px-10 sm:py-9">
        <header className="animate-in-up flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            {greeting && (
              <h1 className="truncate text-[clamp(1.35rem,3vw,2.35rem)] font-light tracking-tight">
                {greeting}
              </h1>
            )}
            <p className="mt-0.5 text-xs uppercase tracking-[0.4em] text-faint">Suave</p>
          </div>

          <div className="flex items-center gap-3">
            <WeatherWidget
              settings={config.weather}
              weather={weather}
              onOpenSettings={() => openSettings('weather')}
            />
            <button
              type="button"
              onClick={() => openSettings('general')}
              aria-label="Open settings"
              title="Settings (S)"
              className="rounded-2xl border border-edge/70 bg-surface/50 p-3 text-muted outline-none transition hover:border-accent/60 hover:text-text focus-visible:ring-focus"
            >
              <GearIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        <section className="animate-in-up flex flex-col items-center gap-7 py-2 sm:gap-9 sm:py-6">
          <Clock settings={config.clock} />
          {config.search.enabled && <SearchBar ref={searchRef} settings={config.search} />}
        </section>

        <main className="flex-1">
          <LinkGrid
            links={config.links}
            appearance={config.appearance}
            onConfigure={configureLink}
            gridRef={gridRef}
          />
        </main>

        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-[0.7rem] text-faint">
          <Hint keys="1-9">open a tile</Hint>
          <Hint keys="Arrows">move around</Hint>
          {config.search.enabled && <Hint keys="/">search</Hint>}
          <Hint keys="S">settings</Hint>
        </footer>
      </div>

      {settingsOpen && (
        <SettingsPanel
          store={store}
          initialTab={settingsTab}
          highlightLinkId={highlightLinkId}
          onClose={() => {
            setSettingsOpen(false)
            setHighlightLinkId(null)
          }}
        />
      )}
    </div>
  )
}

function Hint({ keys, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <kbd className="rounded-md border border-edge px-1.5 py-0.5 font-sans text-[0.68rem] text-muted">
        {keys}
      </kbd>
      {children}
    </span>
  )
}

function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="bg-drift absolute -left-[15%] -top-[35%] h-[85vh] w-[85vw] rounded-full opacity-60 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklab, var(--color-accent) 28%, transparent), transparent 62%)',
        }}
      />
      <div
        className="bg-drift absolute -bottom-[40%] -right-[10%] h-[75vh] w-[70vw] rounded-full opacity-45 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklab, var(--color-accent-deep) 34%, transparent), transparent 65%)',
          animationDelay: '-13s',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,transparent_20%,var(--color-void)_78%)]" />
    </div>
  )
}
