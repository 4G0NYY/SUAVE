const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Svg({ children, className = 'h-6 w-6', ...rest }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base} {...rest}>
      {children}
    </svg>
  )
}

const CLOUD = <path d="M7.5 19h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 12 3.5 3.5 0 0 0 7.5 19Z" />

export function WeatherIcon({ icon, isDay = true, className = 'h-9 w-9' }) {
  switch (icon) {
    case 'clear':
      return isDay ? (
        <Svg className={className}>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
        </Svg>
      ) : (
        <Svg className={className}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </Svg>
      )
    case 'partly':
      return (
        <Svg className={className}>
          {isDay ? (
            <>
              <circle cx="8.5" cy="8" r="3" />
              <path d="M8.5 2.6v1.5M3.1 8h1.5M4.6 4.1l1.1 1.1M12.4 4.1l-1.1 1.1" />
            </>
          ) : (
            <path d="M13.6 8.6A5 5 0 0 1 7 2.9a5 5 0 1 0 6.6 5.7Z" />
          )}
          {CLOUD}
        </Svg>
      )
    case 'cloud':
      return <Svg className={className}>{CLOUD}</Svg>
    case 'fog':
      return (
        <Svg className={className}>
          <path d="M6.6 14.5A3.5 3.5 0 0 1 7.5 8 5.5 5.5 0 0 1 17.6 8.6a3.8 3.8 0 0 1 .6 5.6" />
          <path d="M4 17.5h16M6 21h12" />
        </Svg>
      )
    case 'drizzle':
      return (
        <Svg className={className}>
          <path d="M7.5 15h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 8 3.5 3.5 0 0 0 7.5 15Z" />
          <path d="M9 18.4v1.2M13 18v1.2M17 18.4v1.2" />
        </Svg>
      )
    case 'rain':
      return (
        <Svg className={className}>
          <path d="M7.5 15h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 8 3.5 3.5 0 0 0 7.5 15Z" />
          <path d="M8.6 17.8 7.4 21M12.6 17.8 11.4 21M16.6 17.8 15.4 21" />
        </Svg>
      )
    case 'sleet':
      return (
        <Svg className={className}>
          <path d="M7.5 15h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 8 3.5 3.5 0 0 0 7.5 15Z" />
          <path d="M8.6 17.8 7.4 21M16.6 17.8 15.4 21" />
          <path d="M12 17.6v3.2M10.6 18.4l2.8 1.6M13.4 18.4l-2.8 1.6" />
        </Svg>
      )
    case 'snow':
      return (
        <Svg className={className}>
          <path d="M7.5 15h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 8 3.5 3.5 0 0 0 7.5 15Z" />
          <path d="M9 18v3M7.7 18.8l2.6 1.4M10.3 18.8l-2.6 1.4" />
          <path d="M15 18v3M13.7 18.8l2.6 1.4M16.3 18.8l-2.6 1.4" />
        </Svg>
      )
    case 'thunder':
      return (
        <Svg className={className}>
          <path d="M7.5 14.5h9.2a3.8 3.8 0 0 0 .3-7.6A5.5 5.5 0 0 0 6.6 7.5 3.5 3.5 0 0 0 7.5 14.5Z" />
          <path d="m13 16-3 4h4l-3 4" />
        </Svg>
      )
    default:
      return <Svg className={className}>{CLOUD}</Svg>
  }
}

export const GearIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.1" />
    <path d="M19.4 14a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V20a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H10a1.6 1.6 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V10a1.6 1.6 0 0 0 1.5 1H20a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
  </Svg>
)

export const CloseIcon = (p) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
)

export const SearchIcon = (p) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-3.6-3.6" />
  </Svg>
)

export const PlusIcon = (p) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

export const TrashIcon = (p) => (
  <Svg {...p}>
    <path d="M4 7h16M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M6.5 7 7.4 19a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </Svg>
)

export const UpIcon = (p) => (
  <Svg {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Svg>
)

export const DownIcon = (p) => (
  <Svg {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </Svg>
)

export const DownloadIcon = (p) => (
  <Svg {...p}>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
    <path d="M4.5 18.5h15" />
  </Svg>
)

export const UploadIcon = (p) => (
  <Svg {...p}>
    <path d="M12 16V5M7.5 9.5 12 5l4.5 4.5" />
    <path d="M4.5 19.5h15" />
  </Svg>
)

export const LinkIcon = (p) => (
  <Svg {...p}>
    <path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3" />
    <path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 1 0 5.7 5.7l1.3-1.3" />
  </Svg>
)

export const CheckIcon = (p) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
)
