'use client'

import { useState } from 'react'

async function upload(file: File) {
  const form = new FormData()
  form.append('_payload', JSON.stringify({ alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }))
  form.append('file', file)
  const response = await fetch('/api/media', { method: 'POST', body: form, credentials: 'same-origin' })
  const result = await response.json()
  if (!response.ok) throw new Error(result.errors?.[0]?.message || 'Uploaden is niet gelukt.')
  return result.doc
}

/** Upload a new picture or pick one that was uploaded earlier. */
export function Chooser({ onPick }: { onPick: (media: any) => void }) {
  const [library, setLibrary] = useState<any[]>()
  const [status, setStatus] = useState('')

  const send = async (file?: File) => {
    if (!file) return
    setStatus('Uploaden…')
    try {
      onPick(await upload(file))
      setStatus('')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Uploaden is niet gelukt.')
    }
  }
  const browse = async () => {
    if (library) return setLibrary(undefined)
    const response = await fetch('/api/media?limit=200&depth=0&sort=-createdAt', { credentials: 'same-origin' })
    setLibrary(response.ok ? (await response.json()).docs : [])
  }

  return (
    <div className="kn-chooser">
      <label className="kn-editor-button">
        Uploaden
        <input type="file" accept="image/*" hidden onChange={(event) => { void send(event.target.files?.[0]); event.target.value = '' }} />
      </label>
      <button type="button" className="kn-editor-button" onClick={browse}>{library ? 'Sluiten' : 'Bibliotheek'}</button>
      {status ? <small>{status}</small> : null}
      {library ? (
        <div className="kn-library">
          {library.length ? library.map((media) => (
            <button type="button" key={media.id} title={media.alt} onClick={() => { onPick(media); setLibrary(undefined) }}>
              <img src={media.sizes?.thumbnail?.url || media.url} alt={media.alt} />
            </button>
          )) : <small>Nog niets geüpload.</small>}
        </div>
      ) : null}
    </div>
  )
}

function Thumb({ media, onRemove }: { media: any; onRemove: () => void }) {
  return (
    <div className="kn-thumb">
      {media?.url ? <img src={media.sizes?.thumbnail?.url || media.url} alt="" /> : <span>Afbeelding {String(media?.id ?? media)}</span>}
      <button type="button" className="kn-editor-button" onClick={onRemove}>Verwijderen</button>
    </div>
  )
}

export const mediaField = (label: string, many = false) => ({
  type: 'custom' as const,
  label,
  render: ({ value, onChange }: { value: any; onChange: (value: any) => void }) => {
    const list: any[] = many ? value || [] : value ? [value] : []
    return (
      <div>
        <div className="kn-field-label">{label}</div>
        {list.map((media, index) => <Thumb key={media?.id ?? index} media={media} onRemove={() => onChange(many ? list.filter((_, i) => i !== index) : null)} />)}
        <Chooser onPick={(media) => onChange(many ? [...list, media] : media)} />
      </div>
    )
  }
})
