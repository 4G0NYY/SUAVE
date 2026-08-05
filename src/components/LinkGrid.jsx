import { useCallback, useEffect, useRef } from 'react'
import { LinkTile } from './LinkTile.jsx'
import { TILE_SIZES } from '../lib/config.js'

/**
 * Arrow keys move between tiles by geometry rather than by array index, so
 * navigation stays correct no matter how the grid wraps at a given width.
 * That is what makes this usable from a couch with a keyboard or a remote.
 */
function nearestInDirection(elements, current, direction) {
  const from = current.getBoundingClientRect()
  const cx = from.left + from.width / 2
  const cy = from.top + from.height / 2

  let best = null
  let bestScore = Infinity

  for (const el of elements) {
    if (el === current) continue
    const rect = el.getBoundingClientRect()
    const dx = rect.left + rect.width / 2 - cx
    const dy = rect.top + rect.height / 2 - cy

    const forward = { left: -dx, right: dx, up: -dy, down: dy }[direction]
    if (forward <= 4) continue

    const drift = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx)
    // Heavily penalise sideways drift so a move feels like a straight line.
    const score = forward + drift * 2.5
    if (score < bestScore) {
      bestScore = score
      best = el
    }
  }
  return best
}

export function LinkGrid({ links, appearance, onConfigure, gridRef }) {
  const itemRefs = useRef([])
  const containerRef = useRef(null)

  const size = TILE_SIZES.find((t) => t.id === appearance.tileSize) ?? TILE_SIZES[1]

  const register = useCallback((index) => (el) => {
    itemRefs.current[index] = el
  }, [])

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, links.length)
  }, [links.length])

  useEffect(() => {
    if (!gridRef) return
    gridRef.current = {
      focusFirst: () => itemRefs.current.find(Boolean)?.focus(),
      holdsFocus: () => itemRefs.current.filter(Boolean).includes(document.activeElement),
    }
  }, [gridRef])

  function onKeyDown(event) {
    const direction = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    }[event.key]

    const elements = itemRefs.current.filter(Boolean)
    const active = document.activeElement

    if (direction) {
      if (!elements.includes(active)) return
      const next = nearestInDirection(elements, active, direction)
      if (next) {
        event.preventDefault()
        next.focus()
      }
      return
    }

    if (event.key === 'Home' || event.key === 'End') {
      if (!elements.includes(active)) return
      event.preventDefault()
      const target = event.key === 'Home' ? elements[0] : elements[elements.length - 1]
      target?.focus()
    }
  }

  if (links.length === 0) {
    return (
      <p className="py-16 text-center text-muted">
        No links yet. Press <Kbd>S</Kbd> to open settings and add the first one.
      </p>
    )
  }

  return (
    <div
      ref={containerRef}
      onKeyDown={onKeyDown}
      className="grid w-full gap-4 sm:gap-5"
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${size.min}px, 1fr))` }}
    >
      {links.map((link, index) => (
        <LinkTile
          key={link.id}
          link={link}
          index={index}
          showLabels={appearance.showLabels}
          onConfigure={onConfigure}
          registerRef={register(index)}
          style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
        />
      ))}
    </div>
  )
}

function Kbd({ children }) {
  return (
    <kbd className="rounded-md border border-edge px-1.5 py-0.5 text-xs text-muted">{children}</kbd>
  )
}
