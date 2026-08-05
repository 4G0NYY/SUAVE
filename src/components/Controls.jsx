export function Field({ label, hint, children, htmlFor }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-1.5 block text-sm font-medium text-text/90">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-faint">{hint}</span>}
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-edge bg-abyss/70 px-3.5 py-2.5 text-sm text-text placeholder:text-faint outline-none transition focus:border-accent/70 focus:ring-focus'

export function TextInput(props) {
  return <input {...props} className={`${inputClass} ${props.className ?? ''}`} />
}

export function Select({ children, ...props }) {
  return (
    <select {...props} className={`${inputClass} appearance-none ${props.className ?? ''}`}>
      {children}
    </select>
  )
}

export function TextArea(props) {
  return <textarea {...props} className={`${inputClass} min-h-32 font-mono text-xs ${props.className ?? ''}`} />
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-edge bg-abyss/40 px-3.5 py-3 text-left transition hover:border-edge-bright focus-visible:ring-focus"
    >
      <span>
        <span className="block text-sm font-medium text-text/90">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-faint">{hint}</span>}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
          checked ? 'border-accent bg-accent/35' : 'border-edge-bright bg-surface'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all ${
            checked ? 'left-[1.45rem] bg-accent-soft' : 'left-0.5 bg-faint'
          }`}
        />
      </span>
    </button>
  )
}

export function Button({ variant = 'ghost', className = '', ...props }) {
  const variants = {
    primary:
      'bg-accent-deep/80 text-white border-accent/60 hover:bg-accent-deep hover:border-accent',
    ghost: 'bg-surface/60 text-text/90 border-edge hover:border-edge-bright hover:bg-surface-2',
    danger: 'bg-transparent text-rose-200 border-rose-500/40 hover:bg-rose-500/15 hover:border-rose-400/70',
  }
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition outline-none focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
    />
  )
}

export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...props}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-edge bg-surface/60 text-muted transition outline-none hover:border-edge-bright hover:text-text focus-visible:ring-focus disabled:opacity-30 ${className}`}
    />
  )
}

export function SectionTitle({ title, description }) {
  return (
    <div className="mb-5">
      <h3 className="text-lg font-medium text-text">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
  )
}
