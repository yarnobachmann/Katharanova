'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { Chooser } from '@/components/editor/MediaField'

import { api, message, thumb, upload } from './api'

/** The photo gallery. Everything here is on the website at once. */
export function Photos({ limit }: { limit?: number }) {
  const [photos, setPhotos] = useState<any[]>()
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState<any>()
  const dragged = useRef<number | null>(null)

  const load = useCallback(async () => setPhotos((await api('gallery-photos?sort=order&depth=1&limit=200&where[active][equals]=true')).docs), [])
  useEffect(() => { void load().catch((error) => setStatus(message(error))) }, [load])

  const run = async (busy: string, work: () => Promise<unknown>) => {
    setStatus(busy)
    try {
      await work()
      await load()
      setStatus('Opgeslagen en online')
    } catch (error) {
      setStatus(message(error))
    }
  }

  /** Older photos live on the homepage; they move over first, so adding one does not hide them. */
  const keepOlder = async () => {
    if (photos?.length || (await api('gallery-photos?limit=1&depth=0')).totalDocs) return 0
    const older = ((await api('globals/homepage?depth=0')).galleryItems || []).filter((item: any) => item.image)
    for (const [order, item] of older.entries()) await api('gallery-photos', 'POST', { title: item.caption || 'Foto', caption: item.caption || '', image: item.image, order, active: true })
    return older.length
  }

  const add = (files: FileList | null) => {
    const list = Array.from(files || []).filter((file) => file.type.startsWith('image/'))
    if (!list.length) return
    void run('Uploaden…', async () => {
      const older = await keepOlder()
      let order = Math.max(older - 1, -1, ...(photos || []).map((photo) => photo.order || 0))
      for (const [index, file] of list.entries()) {
        setStatus(`Uploaden ${index + 1} van ${list.length}…`)
        const media = await upload(file)
        await api('gallery-photos', 'POST', { title: 'Foto', image: media.id, order: ++order, active: true })
      }
    })
  }

  const move = (from: number, to: number) => {
    if (!photos || from === to || to < 0 || to >= photos.length) return
    const next = [...photos]
    next.splice(to, 0, ...next.splice(from, 1))
    setPhotos(next)
    setOpen(undefined)
    void run('Volgorde opslaan…', async () => {
      for (const [order, photo] of next.entries()) if (photo.order !== order) await api(`gallery-photos/${photo.id}`, 'PATCH', { order })
    })
  }

  const change = (data: object) => run('Opslaan…', async () => setOpen((await api(`gallery-photos/${open.id}?depth=1`, 'PATCH', data)).doc))

  const remove = () => {
    if (!window.confirm('Deze foto uit de galerij verwijderen? Het bestand blijft bij Alle afbeeldingen.')) return
    const id = open.id
    setOpen(undefined)
    void run('Verwijderen…', () => api(`gallery-photos/${id}`, 'DELETE'))
  }

  const shown = limit ? photos?.slice(0, limit) : photos
  const at = photos?.findIndex((photo) => photo.id === open?.id) ?? -1

  return (
    <section className="kn-dash-section kn-photos" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); add(event.dataTransfer.files) }}>
      <div className="kn-dash-heading">
        <h2>Foto’s</h2>
        <label className="kn-btn kn-btn-main">
          + Foto’s toevoegen
          <input type="file" accept="image/*" multiple hidden onChange={(event) => { add(event.target.files); event.target.value = '' }} />
        </label>
      </div>
      <p className="kn-muted">Of sleep ze hierheen. Ze staan meteen op de fotogallerij. Klik op een foto om hem te wijzigen of te verwijderen, sleep om de volgorde te veranderen.</p>
      <p role="status" className="kn-muted">{status}</p>
      {open ? (
        <div className="kn-form kn-photo-form" key={open.id}>
          <img src={thumb(open.image)} alt="" />
          <label>Bijschrift<input defaultValue={open.caption || ''} onBlur={(event) => { if (event.target.value !== (open.caption || '')) void change({ caption: event.target.value, title: event.target.value || 'Foto' }) }} /></label>
          <div>Andere foto<Chooser onPick={(media) => void change({ image: media.id })} /></div>
          <div className="kn-actions">
            <button type="button" className="kn-btn" onClick={() => move(at, at - 1)}>Eerder</button>
            <button type="button" className="kn-btn" onClick={() => move(at, at + 1)}>Later</button>
            <button type="button" className="kn-btn kn-btn-danger" onClick={remove}>Verwijderen</button>
            <button type="button" className="kn-btn" onClick={() => setOpen(undefined)}>Sluiten</button>
          </div>
        </div>
      ) : null}
      <div className="kn-photo-grid">
        {shown?.map((photo, index) => (
          <button
            type="button" key={photo.id} className={open?.id === photo.id ? 'active' : ''} title={photo.caption || 'Foto'}
            draggable onDragStart={() => { dragged.current = index }} onDragEnd={() => { dragged.current = null }}
            onDrop={(event) => { if (dragged.current === null) return; event.preventDefault(); event.stopPropagation(); move(dragged.current, index) }}
            onClick={() => setOpen(photo)}
          >
            <img src={thumb(photo.image)} alt={photo.caption || ''} />
          </button>
        ))}
      </div>
      {photos && !photos.length ? <p className="kn-muted">Nog geen eigen foto’s.</p> : null}
      {limit && photos?.length ? <p><a href="/bewerken/beheer/fotos">Alle {photos.length} foto’s bewerken</a></p> : null}
    </section>
  )
}
