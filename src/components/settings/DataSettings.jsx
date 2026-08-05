import { useRef, useState } from 'react'
import { exportConfig, parseImport } from '../../lib/config.js'
import { Button, SectionTitle, TextArea } from '../Controls.jsx'
import { DownloadIcon, UploadIcon } from '../Icons.jsx'

export function DataSettings({ config, replaceAll, reset }) {
  const fileRef = useRef(null)
  const [paste, setPaste] = useState('')
  const [message, setMessage] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  function say(kind, text) {
    setMessage({ kind, text })
    window.setTimeout(() => setMessage(null), 4000)
  }

  function download() {
    const blob = new Blob([exportConfig(config)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const stamp = new Date().toISOString().slice(0, 10)
    const a = document.createElement('a')
    a.href = url
    a.download = `suave-config-${stamp}.json`
    a.click()
    URL.revokeObjectURL(url)
    say('ok', 'Config downloaded.')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportConfig(config))
      say('ok', 'Config copied to the clipboard.')
    } catch {
      say('bad', 'The browser blocked clipboard access.')
    }
  }

  function applyText(text, source) {
    try {
      replaceAll(parseImport(text))
      say('ok', `Config imported from ${source}.`)
      setPaste('')
    } catch {
      say('bad', 'That file is not valid SUAVE JSON.')
    }
  }

  async function onFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    applyText(await file.text(), file.name)
    event.target.value = ''
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Backup and restore"
        description="Everything lives in this browser's local storage. Export before reinstalling Windows, wiping the browser profile, or moving to another machine."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="primary" onClick={download}>
          <DownloadIcon className="h-4 w-4" />
          Export to file
        </Button>
        <Button onClick={copy}>Copy to clipboard</Button>
        <Button onClick={() => fileRef.current?.click()}>
          <UploadIcon className="h-4 w-4" />
          Import from file
        </Button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
        <Button
          variant="danger"
          onClick={() => {
            if (confirmReset) {
              reset()
              setConfirmReset(false)
              say('ok', 'Back to the default setup.')
            } else {
              setConfirmReset(true)
              window.setTimeout(() => setConfirmReset(false), 5000)
            }
          }}
        >
          {confirmReset ? 'Click again to confirm' : 'Reset everything'}
        </Button>
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium text-text/90">Or paste a config</p>
        <TextArea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder='{ "app": "SUAVE", "config": { ... } }'
          spellCheck="false"
        />
        <Button
          className="mt-2"
          disabled={!paste.trim()}
          onClick={() => applyText(paste, 'the pasted text')}
        >
          Apply pasted config
        </Button>
      </div>

      {message && (
        <p
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
            message.kind === 'ok'
              ? 'border-accent/50 bg-accent/10 text-accent-soft'
              : 'border-rose-500/50 bg-rose-500/10 text-rose-200'
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  )
}
