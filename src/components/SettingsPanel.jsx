import { useEffect, useRef, useState } from 'react'
import { ACCENTS, SEARCH_ENGINES, TILE_SIZES } from '../lib/config.js'
import { Button, Field, SectionTitle, Select, TextInput, Toggle } from './Controls.jsx'
import { CloseIcon } from './Icons.jsx'
import { LinksEditor } from './settings/LinksEditor.jsx'
import { WeatherSettings } from './settings/WeatherSettings.jsx'
import { DataSettings } from './settings/DataSettings.jsx'

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'links', label: 'Links' },
  { id: 'weather', label: 'Weather' },
  { id: 'search', label: 'Search' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'data', label: 'Backup' },
]

export function SettingsPanel({ store, onClose, initialTab = 'general', highlightLinkId }) {
  const { config, update, setLinks, replaceAll, reset } = store
  const [tab, setTab] = useState(initialTab)
  const panelRef = useRef(null)

  useEffect(() => setTab(initialTab), [initialTab])

  useEffect(() => {
    const previous = document.activeElement
    panelRef.current?.focus()
    return () => {
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden">
      <div
        className="animate-fade absolute inset-0 bg-void/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="SUAVE settings"
        className="panel animate-pop relative m-auto flex h-full max-h-[min(90vh,58rem)] w-full max-w-5xl flex-col overflow-hidden rounded-none shadow-2xl outline-none sm:h-auto sm:rounded-3xl"
      >
        <header className="flex items-center justify-between gap-4 border-b border-edge px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-xl font-medium">Settings</h2>
            <p className="text-xs text-faint">
              Saved in this browser as you type. Nothing leaves the machine.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-xl border border-edge bg-surface/60 p-2.5 text-muted outline-none transition hover:border-accent/60 hover:text-text focus-visible:ring-focus"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav
            aria-label="Settings sections"
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-edge p-3 sm:w-52 sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r sm:p-4"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium outline-none transition focus-visible:ring-focus ${
                  tab === t.id
                    ? 'border border-accent/50 bg-accent/15 text-text'
                    : 'border border-transparent text-muted hover:bg-surface-2/70 hover:text-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
            {tab === 'general' && <GeneralSettings config={config} update={update} />}
            {tab === 'links' && (
              <LinksEditor links={config.links} setLinks={setLinks} highlightId={highlightLinkId} />
            )}
            {tab === 'weather' && <WeatherSettings settings={config.weather} update={update} />}
            {tab === 'search' && <SearchSettings settings={config.search} update={update} />}
            {tab === 'appearance' && (
              <AppearanceSettings settings={config.appearance} update={update} />
            )}
            {tab === 'data' && (
              <DataSettings config={config} replaceAll={replaceAll} reset={reset} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function GeneralSettings({ config, update }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionTitle title="You and the clock" description="The bits at the top of the screen." />

      <Field label="Display name" hint="Used in the greeting. Leave it empty to drop the name.">
        <TextInput
          value={config.profile.name}
          placeholder="Ramon"
          maxLength={40}
          onChange={(e) => update('profile', { name: e.target.value })}
        />
      </Field>

      <Field label="Greeting style">
        <Select
          value={config.profile.greeting}
          onChange={(e) => update('profile', { greeting: e.target.value })}
        >
          <option value="welcome">Welcome back</option>
          <option value="timeOfDay">Good morning, afternoon, evening</option>
          <option value="none">No greeting</option>
        </Select>
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle
          checked={config.clock.hour12}
          onChange={(v) => update('clock', { hour12: v })}
          label="12 hour clock"
          hint={config.clock.hour12 ? 'Shows AM and PM.' : 'Currently 24 hour.'}
        />
        <Toggle
          checked={config.clock.seconds}
          onChange={(v) => update('clock', { seconds: v })}
          label="Show seconds"
          hint="Adds a small seconds counter."
        />
        <Toggle
          checked={config.clock.showDate}
          onChange={(v) => update('clock', { showDate: v })}
          label="Show the date"
        />
      </div>

      <Field
        label="Language for date and time"
        hint="Leave empty to follow the browser. Examples: de-CH, en-GB, fr-FR."
      >
        <TextInput
          value={config.clock.locale}
          placeholder="de-CH"
          spellCheck="false"
          onChange={(e) => update('clock', { locale: e.target.value.trim() })}
        />
      </Field>
    </div>
  )
}

function SearchSettings({ settings, update }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Quick search"
        description="Press the slash key anywhere on the dashboard to jump into the search box."
      />

      <Toggle
        checked={settings.enabled}
        onChange={(v) => update('search', { enabled: v })}
        label="Show the search box"
      />

      <Field label="Search engine">
        <Select value={settings.engine} onChange={(e) => update('search', { engine: e.target.value })}>
          {SEARCH_ENGINES.map((e) => (
            <option key={e.id} value={e.id}>
              {e.label}
            </option>
          ))}
        </Select>
      </Field>

      {settings.engine === 'custom' && (
        <Field
          label="Custom search URL"
          hint="Use %s where the query belongs, for example https://my.site/search?q=%s"
        >
          <TextInput
            value={settings.customUrl}
            placeholder="https://example.com/search?q=%s"
            spellCheck="false"
            onChange={(e) => update('search', { customUrl: e.target.value })}
          />
        </Field>
      )}
    </div>
  )
}

function AppearanceSettings({ settings, update }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Appearance"
        description="Dark by design. The accent drives the glow, the focus ring and the highlights."
      />

      <div>
        <p className="mb-2 text-sm font-medium text-text/90">Accent</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ACCENTS.map((a) => {
            const active = settings.accent === a.id
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => update('appearance', { accent: a.id })}
                aria-pressed={active}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm outline-none transition focus-visible:ring-focus ${
                  active
                    ? 'border-accent bg-accent/15 text-text'
                    : 'border-edge bg-abyss/40 text-muted hover:border-edge-bright hover:text-text'
                }`}
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-full border border-white/15"
                  style={{ background: `linear-gradient(135deg, ${a.accent}, ${a.deep})` }}
                />
                <span className="min-w-0 truncate">{a.label}</span>
                {active && <span className="ml-auto text-xs text-accent-soft">on</span>}
              </button>
            )
          })}
        </div>
      </div>

      <Field label="Tile size" hint="Bigger tiles are easier to read from the sofa.">
        <Select
          value={settings.tileSize}
          onChange={(e) => update('appearance', { tileSize: e.target.value })}
        >
          {TILE_SIZES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle
          checked={settings.showLabels}
          onChange={(v) => update('appearance', { showLabels: v })}
          label="Show tile names"
          hint="Turn off for an icon only wall."
        />
        <Toggle
          checked={settings.glow}
          onChange={(v) => update('appearance', { glow: v })}
          label="Background glow"
          hint="A slow moving light behind the dashboard."
        />
      </div>

      <p className="rounded-xl border border-edge bg-abyss/40 px-3.5 py-3 text-xs leading-relaxed text-faint">
        Every accent keeps the same brightness contrast against the background, so the interface
        stays readable if colour alone is hard to judge. Focus is always drawn with a thick ring, not
        just a colour change.
      </p>
    </div>
  )
}
