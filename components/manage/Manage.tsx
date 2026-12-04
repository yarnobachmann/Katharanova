'use client'

import { useCallback, useEffect, useState } from 'react'

import { api, message, thumb, upload } from './api'
import { Form } from './Form'
import { sections, settingsForms } from './sections'

/** Loads once and again after every change, with a line that says how it went. */
function useList<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [status, setStatus] = useState('')
  const load = useCallback(async () => setData(await fetcher()), [fetcher])
  useEffect(() => { void load().catch((error) => setStatus(message(error))) }, [load])
  const run = async (work: () => Promise<unknown>, done = 'Opgeslagen en online') => {
    setStatus('Bezig…')
    try {
      await work()
      await load()
      setStatus(done)
    } catch (error) {
      setStatus(message(error))
    }
  }
  return { data, status, run }
}

function Records({ id }: { id: string }) {
  const section = sections[id]!
  const name = section.titleField || 'title'
  const drafts = Boolean(section.editor)
  const fetcher = useCallback(async () => ({
    docs: (await api(`${section.collection}?sort=${section.sort}&depth=0&limit=200${drafts ? '&draft=true' : ''}`)).docs as any[],
    categories: section.fields.some((field) => field.type === 'categories') ? (await api('blog-categories?sort=order&depth=0&limit=100')).docs as any[] : []
  }), [section, drafts])
  const { data, status, run } = useList(fetcher)
  const [open, setOpen] = useState<number>()
  const [title, setTitle] = useState('')

  const create = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    void run(async () => {
      const blank = section.blank(title.trim(), data?.docs.length || 0)
      const result = await api(`${section.collection}${drafts ? '?draft=true' : ''}`, 'POST', drafts ? { ...blank, _status: 'draft' } : blank)
      setTitle('')
      // A new page goes straight to its editor.
      if (section.editor) window.location.assign(`/bewerken/${section.editor}-${result.doc.id}`)
      else setOpen(result.doc.id)
    }, 'Toegevoegd')
  }

  return (
    <>
      <h1>{section.title}</h1>
      <p className="kn-muted">{section.intro}</p>
      <form className="kn-add" onSubmit={create}>
        <input aria-label={section.add} placeholder={name === 'question' ? 'Typ de vraag' : 'Typ de titel'} value={title} onChange={(event) => setTitle(event.target.value)} />
        <button type="submit" className="kn-btn kn-btn-main">+ {section.add}</button>
      </form>
      <p role="status" className="kn-muted">{status}</p>
      <ul className="kn-list">
        {data?.docs.map((doc) => {
          const waiting = drafts && doc._status === 'draft'
          return (
            <li key={doc.id}>
              <div>
                <strong>{doc[name]}</strong>
                {waiting ? <span className="kn-dash-draft">Concept</span> : null}
                <span className="kn-actions">
                  {section.editor ? <a className="kn-btn kn-btn-main" href={`/bewerken/${section.editor}-${doc.id}`}>Pagina bewerken</a> : null}
                  <button type="button" className="kn-btn" onClick={() => setOpen(open === doc.id ? undefined : doc.id)}>{section.editor ? 'Instellingen' : 'Bewerken'}</button>
                </span>
              </div>
              {open === doc.id ? (
                <Form
                  key={doc.updatedAt} fields={section.fields} initial={doc} categories={data.categories}
                  onSave={(changes) => run(
                    // With a concept waiting, settings join it, so saving them does not publish the concept.
                    () => api(`${section.collection}/${doc.id}${waiting ? '?draft=true' : ''}`, 'PATCH', changes),
                    waiting ? 'Opgeslagen bij het concept. Publiceer de pagina om het online te zetten.' : undefined
                  )}
                >
                  <button type="button" className="kn-btn kn-btn-danger" onClick={() => { if (window.confirm(`“${doc[name]}” definitief verwijderen? Dit kan niet ongedaan worden gemaakt.`)) void run(() => api(`${section.collection}/${doc.id}`, 'DELETE'), 'Verwijderd') }}>Verwijderen</button>
                </Form>
              ) : null}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Global({ title, intro, global, fields }: (typeof settingsForms)[number]) {
  const fetcher = useCallback(() => api(`globals/${global}?depth=1`), [global])
  const { data, status, run } = useList<any>(fetcher)
  return (
    <section className="kn-dash-section">
      <h2>{title}</h2>
      <p className="kn-muted">{intro}</p>
      {data ? <Form key={data.updatedAt} fields={fields} initial={data} onSave={(changes) => run(() => api(`globals/${global}`, 'POST', changes))} /> : null}
      <p role="status" className="kn-muted">{status}</p>
    </section>
  )
}

const library = async () => (await api('media?limit=500&depth=0&sort=-createdAt')).docs as any[]

function Library() {
  const { data, status, run } = useList(library)
  const [open, setOpen] = useState<any>()
  const remove = () => {
    if (!window.confirm('Deze afbeelding definitief verwijderen? Ze verdwijnt ook van alle pagina’s en uit de galerij.')) return
    const id = open.id
    setOpen(undefined)
    void run(() => api(`media/${id}`, 'DELETE'), 'Verwijderd')
  }
  return (
    <>
      <h1>Alle afbeeldingen</h1>
      <p className="kn-muted">Alles wat je hebt geüpload.</p>
      <label className="kn-btn kn-btn-main">
        + Uploaden
        <input type="file" accept="image/*" multiple hidden onChange={(event) => { const files = Array.from(event.target.files || []); event.target.value = ''; void run(async () => { for (const file of files) await upload(file) }, 'Geüpload') }} />
      </label>
      <p role="status" className="kn-muted">{status}</p>
      {open ? (
        <div className="kn-form kn-photo-form" key={open.id}>
          <img src={thumb(open)} alt="" />
          <label>Omschrijving (voor wie de foto niet ziet)<input defaultValue={open.alt || ''} onBlur={(event) => { if (event.target.value && event.target.value !== open.alt) void run(() => api(`media/${open.id}`, 'PATCH', { alt: event.target.value })) }} /></label>
          <div className="kn-actions">
            <button type="button" className="kn-btn kn-btn-danger" onClick={remove}>Verwijderen</button>
            <button type="button" className="kn-btn" onClick={() => setOpen(undefined)}>Sluiten</button>
          </div>
        </div>
      ) : null}
      <div className="kn-photo-grid">
        {data?.map((item) => <button type="button" key={item.id} title={item.alt} onClick={() => setOpen(item)}><img src={thumb(item)} alt={item.alt} /></button>)}
      </div>
    </>
  )
}

function Account({ user }: { user: { id: number; email: string } }) {
  const [status, setStatus] = useState('')
  const send = async (event: React.FormEvent<HTMLFormElement>, work: (data: Record<string, string>) => Promise<unknown>, done: string) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (data.password !== data.again) return setStatus('De twee wachtwoorden zijn niet gelijk.')
    try {
      await work(data)
      form.reset()
      setStatus(done)
    } catch (error) {
      setStatus(message(error))
    }
  }
  const passwords = (
    <>
      <label>Nieuw wachtwoord<input type="password" name="password" minLength={12} required autoComplete="new-password" /></label>
      <label>Nog een keer<input type="password" name="again" minLength={12} required autoComplete="new-password" /></label>
    </>
  )
  return (
    <>
      <h1>Account</h1>
      <p className="kn-muted">Ingelogd als {user.email}</p>
      <p role="status" className="kn-muted">{status}</p>
      <h2>Wachtwoord wijzigen</h2>
      <form className="kn-form" onSubmit={(event) => send(event, (data) => api(`users/${user.id}`, 'PATCH', { password: data.password }), 'Wachtwoord gewijzigd')}>
        {passwords}
        <div className="kn-actions"><button type="submit" className="kn-btn kn-btn-main">Wijzigen</button></div>
      </form>
      <h2 className="kn-dash-section">Gebruiker toevoegen</h2>
      <p className="kn-muted">Die persoon kan alles op de website wijzigen.</p>
      <form className="kn-form" onSubmit={(event) => send(event, (data) => api('users', 'POST', { email: data.email, password: data.password }), 'Gebruiker toegevoegd')}>
        <label>E-mailadres<input type="email" name="email" required autoComplete="off" /></label>
        {passwords}
        <div className="kn-actions"><button type="submit" className="kn-btn kn-btn-main">Toevoegen</button></div>
      </form>
    </>
  )
}

export function Manage({ section, user }: { section: string; user: { id: number; email: string } }) {
  if (Object.hasOwn(sections, section)) return <Records key={section} id={section} />
  if (section === 'instellingen') return <><h1>Instellingen</h1>{settingsForms.map((form) => <Global key={form.global} {...form} />)}</>
  if (section === 'afbeeldingen') return <Library />
  return <Account user={user} />
}
