import { forwardRef, useState } from 'react'
import { searchUrlFor, SEARCH_ENGINES } from '../lib/config.js'
import { SearchIcon } from './Icons.jsx'

export const SearchBar = forwardRef(function SearchBar({ settings }, ref) {
  const [query, setQuery] = useState('')
  const engine = SEARCH_ENGINES.find((e) => e.id === settings.engine) ?? SEARCH_ENGINES[0]

  function onSubmit(event) {
    event.preventDefault()
    const target = searchUrlFor(settings, query.trim())
    if (!query.trim() || !target) return
    window.location.href = target
  }

  return (
    <form onSubmit={onSubmit} role="search" className="mx-auto w-full max-w-2xl">
      <div className="group relative flex items-center">
        <span className="pointer-events-none absolute left-5 text-faint transition group-focus-within:text-accent-soft">
          <SearchIcon className="h-5 w-5" />
        </span>
        <input
          ref={ref}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setQuery('')
              e.currentTarget.blur()
            }
            e.stopPropagation()
          }}
          placeholder={`Search with ${engine.label}`}
          aria-label={`Search with ${engine.label}`}
          spellCheck="false"
          autoComplete="off"
          className="w-full rounded-full border border-edge/70 bg-surface/40 py-3.5 pl-14 pr-24 text-base text-text placeholder:text-faint outline-none transition focus:border-accent/60 focus:bg-surface-2/60 focus:ring-focus [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="pointer-events-none absolute right-5 rounded-md border border-edge px-2 py-1 text-[0.7rem] font-medium text-faint transition group-focus-within:opacity-0">
          /
        </kbd>
      </div>
    </form>
  )
})
