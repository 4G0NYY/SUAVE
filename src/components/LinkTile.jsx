import { useState } from 'react'
import { hostOf, normalizeUrl } from '../lib/config.js'
import { PlusIcon } from './Icons.jsx'

function faviconUrl(url) {
  const host = hostOf(url)
  if (!host) return ''
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`
}

function LetterMark({ title }) {
  const letter = (title || '?').trim().charAt(0).toUpperCase()
  return (
    <span className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-accent-deep/70 to-accent/25 text-[1.9em] font-semibold text-white/90">
      {letter}
    </span>
  )
}

export function LinkTile({ link, index, showLabels, onConfigure, registerRef, ...rest }) {
  const [broken, setBroken] = useState(false)
  const href = normalizeUrl(link.url)
  const empty = !href

  const icon = link.icon ?? { type: 'auto', value: '' }
  let art
  if (icon.type === 'emoji' && icon.value) {
    art = <span className="text-[1.9em] leading-none">{icon.value}</span>
  } else if (icon.type === 'letter' || broken || (icon.type === 'auto' && !href)) {
    art = <LetterMark title={link.title} />
  } else {
    const src = icon.type === 'url' && icon.value ? icon.value : faviconUrl(href)
    art = src ? (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className="h-full w-full rounded-xl object-contain"
      />
    ) : (
      <LetterMark title={link.title} />
    )
  }

  const shared =
    'group animate-pop relative flex aspect-4/3 flex-col items-center justify-center gap-3 rounded-3xl p-4 text-center transition duration-200 outline-none focus-visible:ring-focus'

  const content = (
    <>
      {index < 9 && (
        <span className="absolute left-3 top-3 text-[0.7rem] font-medium tabular-nums text-faint opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {index + 1}
        </span>
      )}
      <span className="flex h-[clamp(2.2rem,4.5vw,3.6rem)] w-[clamp(2.2rem,4.5vw,3.6rem)] items-center justify-center">
        {empty ? (
          <span className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-edge-bright text-faint">
            <PlusIcon className="h-6 w-6" />
          </span>
        ) : (
          art
        )}
      </span>
      {showLabels && (
        <span className="line-clamp-2 text-[clamp(0.8rem,1.15vw,1.05rem)] font-medium text-text/90">
          {link.title || hostOf(link.url) || 'Untitled'}
        </span>
      )}
      {empty && showLabels && (
        <span className="text-[0.7rem] uppercase tracking-widest text-faint">Set a URL</span>
      )}
    </>
  )

  if (empty) {
    return (
      <button
        type="button"
        ref={registerRef}
        onClick={() => onConfigure(link.id)}
        title="This tile has no URL yet. Opens settings."
        className={`${shared} border border-dashed border-edge-bright/80 bg-surface/25 hover:border-accent/60 hover:bg-surface-2/50`}
        {...rest}
      >
        {content}
      </button>
    )
  }

  return (
    <a
      ref={registerRef}
      href={href}
      title={link.title}
      className={`${shared} border border-edge/60 bg-surface/45 hover:-translate-y-1 hover:border-accent/60 hover:bg-surface-2/70 hover:shadow-[0_18px_50px_-20px_var(--color-accent)] focus-visible:-translate-y-1`}
      {...rest}
    >
      {content}
    </a>
  )
}
