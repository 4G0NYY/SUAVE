import { useEffect, useRef, useState } from 'react'
import { makeId, hostOf } from '../../lib/config.js'
import { Button, IconButton, TextInput, Select, Field, SectionTitle } from '../Controls.jsx'
import { PlusIcon, TrashIcon, UpIcon, DownIcon, LinkIcon } from '../Icons.jsx'

const ICON_TYPES = [
  { id: 'auto', label: 'Site favicon (automatic)' },
  { id: 'emoji', label: 'Emoji' },
  { id: 'letter', label: 'First letter' },
  { id: 'url', label: 'Image URL' },
]

function LinkRow({ link, index, total, onChange, onMove, onRemove, highlight }) {
  const [open, setOpen] = useState(highlight)
  const rowRef = useRef(null)

  useEffect(() => {
    if (highlight) {
      setOpen(true)
      rowRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [highlight])

  const set = (patch) => onChange({ ...link, ...patch })
  const iconType = link.icon?.type ?? 'auto'

  return (
    <li
      ref={rowRef}
      className={`rounded-2xl border bg-abyss/40 transition ${
        highlight ? 'border-accent/70 shadow-[0_0_30px_-10px_var(--color-accent)]' : 'border-edge'
      }`}
    >
      <div className="flex items-center gap-2 p-2.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left outline-none transition hover:bg-surface/60 focus-visible:ring-focus"
        >
          <span className="text-faint">
            <LinkIcon className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{link.title || 'Untitled'}</span>
            <span className="block truncate text-xs text-faint">
              {hostOf(link.url) || 'no URL set'}
            </span>
          </span>
        </button>
        <IconButton label="Move up" onClick={() => onMove(index, -1)} disabled={index === 0}>
          <UpIcon className="h-4 w-4" />
        </IconButton>
        <IconButton
          label="Move down"
          onClick={() => onMove(index, 1)}
          disabled={index === total - 1}
        >
          <DownIcon className="h-4 w-4" />
        </IconButton>
        <IconButton
          label={`Remove ${link.title || 'link'}`}
          onClick={() => onRemove(link.id)}
          className="hover:border-rose-400/60 hover:text-rose-200"
        >
          <TrashIcon className="h-4 w-4" />
        </IconButton>
      </div>

      {open && (
        <div className="grid gap-3 border-t border-edge/70 p-4 sm:grid-cols-2">
          <Field label="Name">
            <TextInput
              value={link.title}
              placeholder="Netflix"
              onChange={(e) => set({ title: e.target.value })}
            />
          </Field>
          <Field label="URL">
            <TextInput
              value={link.url}
              placeholder="netflix.com"
              inputMode="url"
              spellCheck="false"
              onChange={(e) => set({ url: e.target.value })}
            />
          </Field>
          <Field label="Icon">
            <Select
              value={iconType}
              onChange={(e) => set({ icon: { type: e.target.value, value: '' } })}
            >
              {ICON_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          {(iconType === 'emoji' || iconType === 'url') && (
            <Field
              label={iconType === 'emoji' ? 'Emoji' : 'Image URL'}
              hint={
                iconType === 'emoji'
                  ? 'Paste any emoji, for example a popcorn or a film reel.'
                  : 'Any image the browser can load. Square images look best.'
              }
            >
              <TextInput
                value={link.icon?.value ?? ''}
                placeholder={iconType === 'emoji' ? '🎬' : 'https://example.com/icon.png'}
                onChange={(e) => set({ icon: { type: iconType, value: e.target.value } })}
              />
            </Field>
          )}
        </div>
      )}
    </li>
  )
}

export function LinksEditor({ links, setLinks, highlightId }) {
  function change(next) {
    setLinks((prev) => prev.map((l) => (l.id === next.id ? next : l)))
  }

  function move(index, delta) {
    setLinks((prev) => {
      const target = index + delta
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [item] = copy.splice(index, 1)
      copy.splice(target, 0, item)
      return copy
    })
  }

  function remove(id) {
    setLinks((prev) => prev.filter((l) => l.id !== id))
  }

  function add() {
    setLinks((prev) => [...prev, { id: makeId(), title: 'New link', url: '', icon: { type: 'auto', value: '' } }])
  }

  return (
    <div>
      <SectionTitle
        title="Links"
        description="These are the tiles on the dashboard. Order here is the order on screen, and the first nine can be opened with the number keys."
      />
      <ul className="flex flex-col gap-2.5">
        {links.map((link, index) => (
          <LinkRow
            key={link.id}
            link={link}
            index={index}
            total={links.length}
            onChange={change}
            onMove={move}
            onRemove={remove}
            highlight={link.id === highlightId}
          />
        ))}
      </ul>
      <Button variant="primary" onClick={add} className="mt-4 w-full">
        <PlusIcon className="h-4 w-4" />
        Add link
      </Button>
    </div>
  )
}
