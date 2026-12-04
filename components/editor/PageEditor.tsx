'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createUsePuck, Puck, useGetPuck, type Config, type Data } from '@puckeditor/core'

import { Block } from '@/components/blocks/PageBlocks'
import { EditContext } from '@/components/editable/Editable'
import { AboutPreview } from '@/components/pages/AboutPreview'
import { BlogPagePreview } from '@/components/pages/BlogPagePreview'
import { BlogPostPreview } from '@/components/pages/BlogPostPreview'
import { ContactPreview } from '@/components/pages/ContactPreview'
import { GalleryPreview } from '@/components/pages/GalleryPreview'
import { HomeView } from '@/components/pages/HomePreview'
import { LegalPagePreview } from '@/components/pages/LegalPagePreview'
import { LocationPreview } from '@/components/pages/LocationPreview'
import { TarievenPreview } from '@/components/pages/TarievenPreview'
import { TreatmentPageTemplate } from '@/components/pages/TreatmentPage'
import { WorkshopDetailPreview } from '@/components/pages/WorkshopDetailPreview'
import { WorkshopsPreview } from '@/components/pages/WorkshopsPreview'
import { toStoredBlock } from '@/lib/editor/blocks'
import { cardPath, overlayCards } from '@/lib/editor/cards'
import { type Field, fieldsFor, icons, key, target } from '@/lib/editor/pages'
import { htmlToLexical, lexicalToHtml } from '@/lib/editor/richtext'
import { mediaUrl } from '@/lib/live-preview'

import { Chooser, mediaField } from './MediaField'
import '@puckeditor/core/no-external.css'
import './editor.css'

const usePuck = createUsePuck()
const heading = { type: 'text' as const, label: 'Titel (optioneel)', contentEditable: true, placeholder: 'Titel' }
const body = { type: 'richtext' as const, label: 'Tekst', contentEditable: true, options: { codeBlock: false as const, horizontalRule: false as const, textAlign: false as const } }

/** A block as visitors see it; an empty one says what to do. */
function Preview({ type, props }: { type: string; props: any }) {
  const empty = (type === 'image' && !props.image) || (type === 'gallery' && !props.images?.length)
    || (type === 'quote' && !props.quote) || (type === 'button' && !(props.label && props.href))
  const text = (type === 'text' || type === 'columns') && !props.bodyLocked ? <div>{props.body}</div> : undefined
  return (
    <section className="section-tight kn-block">
      {empty ? <p className="kn-empty">Leeg blok. Klik erop en vul het rechts in.</p> : <Block block={{ ...props, blockType: type, body: props._body }} text={text} />}
    </section>
  )
}

const component = (label: string, type: string, fields: Record<string, any>, defaults: Record<string, any> = {}) => ({
  label,
  fields,
  defaultProps: { heading: '', ...defaults },
  render: (props: any) => <Preview type={type} props={props} />
})

const components = {
  text: component('Tekst', 'text', { heading, body }, { body: '<p>Typ hier je tekst.</p>' }),
  image: component('Afbeelding', 'image', { heading, image: mediaField('Afbeelding'), caption: { type: 'text', label: 'Onderschrift', contentEditable: true } }),
  gallery: component('Fotorij', 'gallery', { heading, images: mediaField('Afbeeldingen', true) }, { images: [] }),
  columns: component('Tekst naast foto', 'columns', {
    heading, body, image: mediaField('Afbeelding'),
    imageLeft: { type: 'radio', label: 'Foto links', options: [{ label: 'Nee', value: false }, { label: 'Ja', value: true }] }
  }, { body: '<p>Typ hier je tekst.</p>', imageLeft: false }),
  quote: component('Quote', 'quote', { quote: { type: 'textarea', label: 'Quote', contentEditable: true } }, { quote: 'Typ hier je quote.' }),
  button: component('Knop', 'button', { heading, label: { type: 'text', label: 'Knoptekst', contentEditable: true }, href: { type: 'text', label: 'Link' } }, { label: 'Plan een afspraak', href: '/contact' })
} as Config['components']

const galleryPhotos = {
  type: 'array' as const,
  label: 'Foto’s (sleep voor de volgorde). Zonder eigen foto’s zie je voorbeelden.',
  arrayFields: { image: mediaField('Foto'), caption: { type: 'text' as const, label: 'Bijschrift' } },
  getItemSummary: (row: any, index?: number) => row.caption || `Foto ${(index ?? 0) + 1}`,
  defaultItemProps: { image: null, caption: '' }
}

/** The panel and typing places for one page. */
function rootFields(fields: Field[], locked: string[]): Record<string, any> {
  const items = (field: Field) => Object.fromEntries(field.items!.map((entry) => [entry.name,
    entry.type === 'image' ? mediaField(entry.label)
      : entry.type === 'icon' ? { type: 'select', label: entry.label, options: icons }
        : { type: entry.type === 'long' ? 'textarea' : 'text', label: entry.label }]))
  const made = (field: Field): any => {
    const { label } = field
    switch (field.type) {
      case 'inline': case 'text': return { type: 'text', label }
      case 'inlineLong': case 'long': return { type: 'textarea', label }
      case 'image': return mediaField(label)
      case 'rich': return locked.includes(key(field.name))
        ? { type: 'custom', label, render: () => <p><strong>{label}</strong><br />Deze tekst heeft opmaak die hier niet bewaard kan worden. Pas hem aan via Beheer.</p> }
        : { type: 'richtext', label, options: { codeBlock: false, horizontalRule: false, textAlign: false } }
      case 'labels': return { type: 'array', label, getItemSummary: (row: any) => row.label || 'Punt', defaultItemProps: { label: '' }, arrayFields: { label: { type: 'text', label: 'Tekst' } } }
      case 'list': return {
        type: 'array', label, arrayFields: items(field),
        getItemSummary: (row: any, index?: number) => row.label || row.title || row.caption || `Regel ${(index ?? 0) + 1}`,
        defaultItemProps: Object.fromEntries(field.items!.map((entry) => [entry.name, entry.type === 'image' ? null : entry.type === 'icon' ? 'sparkles' : '']))
      }
    }
  }
  return Object.fromEntries(fields.map((field) => [key(field.name), made(field)]))
}

/** A picture as the site's components read it. */
const picture = (media: any) => (media && typeof media === 'object' ? mediaUrl(media) : '')

/** The page data with everything the editor holds laid over it. */
function overlay(page: any, fields: Field[], props: Record<string, any>, stored: Record<string, any>) {
  const result: any = { ...page, texts: props.texts || {}, ...(page.hero ? { hero: { ...page.hero } } : {}), ...(page.cta ? { cta: { ...page.cta } } : {}) }
  for (const field of fields) {
    const name = key(field.name)
    if (!(name in props)) continue
    let value = props[name]
    if (field.type === 'image') {
      // A removed picture falls back to the standard one on the site, so that one stays in view.
      if (!picture(value)) continue
      value = picture(value)
    }
    if (field.type === 'rich') {
      // The rich text control hands over an element while it is being typed in.
      if (typeof value !== 'string') continue
      value = stored[name] && value === lexicalToHtml(stored[name]) ? stored[name] : htmlToLexical(value)
    }
    if (field.type === 'labels') value = (value || []).map((row: any) => row.label).filter(Boolean)
    if (field.type === 'list') {
      value = (value || []).map((row: any) => Object.fromEntries(field.items!.map((entry) => [entry.name, entry.type === 'image' ? picture(row[entry.name]) : row[entry.name]])))
    }
    const [first, second] = (field.shows || field.name).split('.') as [string, string?]
    if (second) result[first] = { ...result[first], [second]: value }
    else result[first] = value
  }
  if (props.galleryPhotos && (props.galleryPhotos.length || page.ownPhotos)) {
    // `at` is the row in the list, also when an earlier row has no picture yet.
    result.galleryItems = props.galleryPhotos.map((row: any, at: number) => ({ at, caption: row.caption, image: picture(row.image) && mediaUrl(row.image) })).filter((row: any) => row.image)
  }
  return result
}

/** Where a typed text or chosen picture belongs among the editor's values. */
function put(props: Record<string, any>, path: string, value: unknown): Record<string, any> {
  const [first, second, third] = path.split('.') as [string, string?, string?]
  if (second === undefined) return { ...props, [first]: value }
  if (second === 'new') return { ...props, [first]: [...(props[first] || []), { [third!]: value, caption: '' }] }
  if (first === 'cards') return { ...props, cards: { ...props.cards, [path.slice('cards.'.length)]: value } }
  if (first === 'texts') return { ...props, texts: { ...props.texts, [second]: value } }
  if (first === 'hero' || first === 'cta') return { ...props, [`${first}__${second}`]: value }
  const rows = [...(props[first] || [])]
  const row = Number(second)
  rows[row] = { ...rows[row], [third || 'label']: value }
  return { ...props, [first]: rows }
}

/** Lets the parts on the page write back into the editor. */
function Editing({ locked, pickImage, children }: { locked: string[]; pickImage: (path: string) => void; children: React.ReactNode }) {
  const getPuck = useGetPuck()
  const set = (path: string, value: unknown) => {
    const { appState, dispatch } = getPuck()
    const root = appState.data.root
    dispatch({ type: 'setData', data: { ...appState.data, root: { ...root, props: put(root.props || {}, path, value) } } })
  }
  const remove = (list: string, index: number) => set(list, (getPuck().appState.data.root.props as any)[list].filter((_: unknown, at: number) => at !== index))
  return <EditContext.Provider value={{ set, pickImage, remove, locked }}>{children}</EditContext.Provider>
}

/** The window for choosing another picture, opened from the page. */
function PictureDialog({ path, onClose }: { path: string; onClose: () => void }) {
  const getPuck = useGetPuck()
  const choose = (media: unknown) => {
    const { appState, dispatch } = getPuck()
    const root = appState.data.root
    dispatch({ type: 'setData', data: { ...appState.data, root: { ...root, props: put(root.props || {}, path, media) } } })
    onClose()
  }
  return (
    <div className="kn-dialog" onClick={onClose}>
      <div onClick={(event) => event.stopPropagation()}>
        <strong>Foto kiezen</strong>
        <Chooser onPick={choose} />
        <button type="button" className="kn-editor-button" onClick={onClose}>Annuleren</button>
      </div>
    </div>
  )
}

/** The real page, as visitors see it, with the editor's blocks in their place. */
function LivePage({ id, page, more, slot }: { id: string; page: any; more: any; slot: React.ReactNode }) {
  if (id.startsWith('treatment-')) return <TreatmentPageTemplate treatment={page} slot={slot} />
  if (id.startsWith('workshop-')) return <WorkshopDetailPreview workshop={page} slot={slot} />
  if (id.startsWith('blog-') && id !== 'blog-page') return <BlogPostPreview post={page} related={more.posts} slot={slot} />
  switch (id) {
    case 'homepage': return <HomeView page={page} treatments={more.treatments} workshops={more.workshops} slot={slot} />
    case 'about-page': return <AboutPreview page={page} slot={slot} />
    case 'workshops-page': return <WorkshopsPreview page={page} workshops={more.workshops} slot={slot} />
    case 'tarieven-page': return <TarievenPreview page={page} items={more.items} faqItems={more.faqItems} slot={slot} />
    case 'location-page': return <LocationPreview page={page} slot={slot} />
    case 'gallery-page': return <GalleryPreview page={page} slot={slot} />
    case 'blog-page': return <BlogPagePreview page={page} posts={more.posts} selected="Alles" slot={slot} />
    case 'contact-page': return <ContactPreview page={page} slot={slot} />
    case 'terms-page': return <LegalPagePreview page={page} globalSlug="terms-page" slot={slot} />
    default: return <LegalPagePreview page={page} globalSlug="privacy-page" slot={slot} />
  }
}

/** A click on a block in the list adds it too: below the selected block, otherwise at the end. */
function ListItem({ children, name }: { children: React.ReactNode; name: string }) {
  const dispatch = usePuck((state) => state.dispatch)
  const selector = usePuck((state) => state.appState.ui.itemSelector)
  const count = usePuck((state) => state.appState.data.content.length)
  const add = () => dispatch({ type: 'insert', componentType: name, destinationIndex: selector ? selector.index + 1 : count, destinationZone: 'root:default-zone' })
  return (
    <div role="button" tabIndex={0} title="Klik om toe te voegen, of sleep naar de pagina" onClick={add} onKeyDown={(event) => { if (event.key === 'Enter') add() }}>
      {children}
    </div>
  )
}

function Actions({ status, path, concept, onSave }: { status: string; path: string; concept: boolean; onSave: (data: Data, publish: boolean) => void }) {
  const data = usePuck((state) => state.appState.data)
  return (
    <>
      <span className="kn-status" role="status">{status}</span>
      <a className="kn-link" href="/bewerken">Dashboard</a>
      <a className="kn-link" href={path} target="_blank" rel="noreferrer">Bekijk pagina</a>
      {concept ? <button type="button" className="kn-editor-button" onClick={() => onSave(data, false)}>Concept opslaan</button> : null}
      <button type="button" className="kn-editor-button kn-publish" onClick={() => { if (window.confirm('Weet je zeker dat je wilt publiceren? Bezoekers zien de wijzigingen meteen.')) onSave(data, true) }}>Publiceren</button>
    </>
  )
}

type Props = {
  id: string; title: string; path: string; concept: boolean; initial: Data; page: any; more: any
  locked: string[]; stored: Record<string, any>; draft: boolean
}

export function PageEditor({ id, title, path, concept, initial, page, more, locked, stored, draft }: Props) {
  const [status, setStatus] = useState(draft ? 'Laatste versie is een concept' : concept ? '' : 'Publiceren staat direct online')
  const dirty = useRef(false)
  const published = useRef((initial.root.props || {}) as Record<string, unknown>)
  // Fields sent before are sent again, so changing something back also reaches the concept.
  const touched = useRef(new Set<string>())
  const last = useRef('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Saves go one after another, so a late automatic save never lands on top of a publish.
  const queue = useRef(Promise.resolve())
  const first = useRef(JSON.stringify([initial.root.props, initial.content]))
  const fields = useMemo(() => fieldsFor(target(id)!), [id])
  const gallery = id === 'gallery-page'

  const [picking, setPicking] = useState('')

  const config = useMemo<Config>(() => ({
    components,
    root: {
      fields: { ...rootFields(fields, locked), ...(gallery ? { galleryPhotos } : {}) },
      render: ({ children, ...props }: any) => (
        // Links and forms must not leave the page while editing.
        <div data-editing onClickCapture={(event) => { if ((event.target as HTMLElement).closest('a, button[type="submit"]')) event.preventDefault() }} onSubmitCapture={(event) => event.preventDefault()}>
          <Editing locked={locked} pickImage={setPicking}>
            <LivePage id={id} page={overlay(page, fields, props, stored)} more={overlayCards(more, props.cards)} slot={children} />
          </Editing>
        </div>
      )
    }
  }), [id, gallery, fields, locked, stored, page, more])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty.current) event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const store = async (data: Data, publish: boolean, auto: boolean) => {
    setStatus('Opslaan…')
    const sent = JSON.stringify([data.root.props, data.content])
    try {
      const root = (data.root.props || {}) as Record<string, unknown>
      // Only what really changed is sent, so untouched fields stay as stored.
      const values: Record<string, unknown> = Object.fromEntries(Object.entries(root).filter(([name, value]) => touched.current.has(name) || JSON.stringify(value) !== JSON.stringify(published.current[name])))
      Object.keys(values).forEach((name) => touched.current.add(name))
      for (const field of fields) {
        const name = key(field.name)
        if (field.type === 'rich' && typeof values[name] === 'string') values[name] = htmlToLexical(values[name] as string)
      }
      const response = await fetch(`/api/editor/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ publish, auto, values, layout: data.content.map((entry) => toStoredBlock(entry as never)) })
      })
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || 'Opslaan is niet gelukt.')
      if (publish) {
        published.current = root
        touched.current.clear()
      }
      // Prices and questions have no concept; they wait for publishing.
      const photos = 'galleryPhotos' in values
      const waiting = !publish && (photos || Object.keys((root.cards || {}) as object).some((name) => cardPath(name)?.drafts === false))
      dirty.current = waiting || sent !== last.current
      // New photos have just got their number; read them again.
      if (publish && photos) return window.location.reload()
      setStatus(publish ? 'Gepubliceerd' : waiting ? `Concept opgeslagen. ${photos ? 'Foto’s' : 'Prijzen en vragen'} pas bij Publiceren` : 'Concept opgeslagen')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Opslaan is niet gelukt.')
    }
  }

  const save = (data: Data, publish: boolean, auto = false) => {
    clearTimeout(timer.current)
    last.current ||= JSON.stringify([data.root.props, data.content])
    queue.current = queue.current.then(() => store(data, publish, auto))
  }

  // A few seconds after the last change it is kept as a concept. Visitors only see it after Publiceren.
  const changed = (data: Data) => {
    const now = JSON.stringify([data.root.props, data.content])
    if (now === (last.current || first.current)) return
    last.current = now
    dirty.current = true
    setStatus('Niet opgeslagen')
    clearTimeout(timer.current)
    if (concept) timer.current = setTimeout(() => save(data, false, true), 3000)
  }

  return (
    <Puck
      config={config}
      data={initial}
      headerTitle={title}
      onChange={changed}
      overrides={{ drawerItem: ListItem, headerActions: () => (
        <>
          <Actions status={status} path={path} concept={concept} onSave={save} />
          {picking ? <PictureDialog path={picking} onClose={() => setPicking('')} /> : null}
        </>
      ) }}
    />
  )
}
