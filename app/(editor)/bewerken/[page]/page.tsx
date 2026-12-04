import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'

import { PageEditor } from '@/components/editor/PageEditor'
import * as cms from '@/lib/cms'
import { toEditorBlock } from '@/lib/editor/blocks'
import { fieldsFor, globalPages, key, read, target, type Target } from '@/lib/editor/pages'
import { editable, lexicalToHtml, plainToHtml } from '@/lib/editor/richtext'
import * as preview from '@/lib/live-preview'
import { getPayloadClient } from '@/lib/payload/client'

export const dynamic = 'force-dynamic'

const plain = (value: unknown): any => JSON.parse(JSON.stringify(value))

const globals: Record<string, { published: () => Promise<any>; normalize: (initial: any, data: any) => any }> = {
  homepage: { published: cms.getHomepage, normalize: preview.normalizeHomepage },
  'about-page': { published: cms.getAboutPage, normalize: preview.normalizeAboutPage },
  'workshops-page': { published: cms.getWorkshopsPage, normalize: preview.normalizeWorkshopsPage },
  'tarieven-page': { published: cms.getTarievenPage, normalize: preview.normalizeSimplePage },
  'location-page': { published: cms.getLocationPage, normalize: preview.normalizeLocationPage },
  'gallery-page': { published: cms.getGalleryPage, normalize: preview.normalizeSimplePage },
  'blog-page': { published: cms.getBlogPage, normalize: preview.normalizeSimplePage },
  'contact-page': { published: cms.getContactPage, normalize: preview.normalizeContactPage },
  'terms-page': { published: () => cms.getLegalPage('terms-page'), normalize: preview.normalizeLegalPage },
  'privacy-page': { published: () => cms.getLegalPage('privacy-page'), normalize: preview.normalizeLegalPage }
}

/** What the page's component needs next to the page itself. */
async function extras(id: string) {
  if (id === 'homepage') return { treatments: await cms.getTreatments(), workshops: await cms.getWorkshops() }
  if (id === 'workshops-page') return { workshops: await cms.getWorkshops() }
  if (id === 'tarieven-page') return { items: await cms.getPricingItems(), faqItems: await cms.getFaqs('tarieven') }
  if (id === 'blog-page') return { posts: await cms.getBlogPosts() }
  return {}
}

async function load(payload: any, user: any, found: Target) {
  const access = { user, overrideAccess: false, draft: true, depth: 1 }

  // `draft` is the newest version, also when it is not published yet.
  if ('global' in found) {
    const { published, normalize } = globals[found.global]!
    const [draft, live] = await Promise.all([payload.findGlobal({ slug: found.global, ...access }), published()])
    const page = normalize(live, draft)
    // The gallery photos come from their own list, not from this page.
    if (found.global === 'gallery-page') page.galleryItems = live.galleryItems
    return { draft, page, title: globalPages[found.global]!.title, path: globalPages[found.global]!.path, more: await extras(found.global) }
  }

  const draft = await payload.findByID({ collection: found.collection, id: found.id, disableErrors: true, ...access })
  if (!draft) notFound()
  if (found.collection === 'blog-posts') {
    const posts = await cms.getBlogPosts()
    const live = posts.find((post) => post.slug === draft.slug)
    const page = preview.normalizeBlogPost((live || { ...draft, image: '' }) as any, draft)
    return { draft, page, title: draft.title as string, path: `/blog/${draft.slug}`, more: { posts: posts.filter((post) => post.slug !== draft.slug).slice(0, 3) } }
  }
  const treatment = found.collection === 'treatments'
  const live = treatment ? await cms.getTreatment(draft.slug) : await cms.getWorkshop(draft.slug)
  const empty = { ...draft, image: '', forWho: [], outcomes: [], sessionSteps: [] }
  const page = treatment
    ? preview.normalizeTreatment((live || empty) as any, draft)
    : preview.normalizeWorkshop((live || empty) as any, draft)
  return { draft, page, title: draft.title as string, path: treatment ? `/${draft.slug}` : `/workshops/${draft.slug}`, more: {} }
}

export default async function EditPage({ params }: { params: Promise<{ page: string }> }) {
  const { page: id } = await params
  const found = target(id)
  if (!found) notFound()

  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/bewerken/${id}`)}`)

  const { draft, page, title, path, more } = await load(payload, user, found)

  const values: Record<string, unknown> = {}
  const locked: string[] = []
  const stored: Record<string, unknown> = {}
  for (const field of fieldsFor(found)) {
    const name = key(field.name)
    const shown = read(page, field.shows || field.name)
    if (field.type === 'image') values[name] = read(draft, field.name) ?? null
    else if (field.type === 'rich') {
      if (shown && typeof shown === 'object' && shown.root) {
        if (editable(shown)) {
          values[name] = lexicalToHtml(shown)
          stored[name] = shown
        } else locked.push(name)
      } else if (!shown || typeof shown === 'string') {
        // Nothing written yet, or a standard text: both can be typed in.
        values[name] = plainToHtml(shown || '')
      } else locked.push(name)
    } else if (field.type === 'labels') values[name] = (shown || []).map((entry: any) => ({ label: typeof entry === 'string' ? entry : entry.label }))
    else if (field.type === 'list') {
      // Pictures in a row come from the stored version, which still knows which upload it is.
      const rows: any[] = read(draft, field.name)?.length ? read(draft, field.name) : shown || []
      const sorted = [...rows].sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      values[name] = sorted.map((row) => Object.fromEntries(field.items!.map((entry) => [entry.name, row[entry.name] ?? (entry.type === 'image' ? null : '')])))
    } else values[name] = shown ?? ''
  }

  // Gallery photos are their own items; the page editor adds, changes and removes them.
  if (id === 'gallery-page') {
    const photos = await payload.find({ collection: 'gallery-photos', sort: 'order', depth: 1, limit: 100, where: { active: { equals: true } }, user, overrideAccess: false })
    let rows = photos.docs.map((doc: any) => ({ id: doc.id, image: doc.image, caption: doc.caption || (doc.title === 'Foto' ? '' : doc.title) }))
    if (!rows.length) {
      // Older photos still stored on the homepage; the website shows those until there are own items.
      const home = await payload.findGlobal({ slug: 'homepage', depth: 1, user, overrideAccess: false })
      rows = (home.galleryItems || []).filter((item: any) => item.image?.id).map((item: any) => ({ image: item.image, caption: item.caption || '' }))
    }
    values.galleryPhotos = rows
    // So that taking out the last photo is shown as well.
    page.ownPhotos = rows.length > 0
  }

  values.texts = draft.texts || {}
  page.texts = values.texts

  const data = { root: { props: values }, content: (draft.layout || []).map(toEditorBlock) }

  return (
    <PageEditor
      id={id}
      title={title}
      path={path}
      concept={'global' in found ? globalPages[found.global]!.concept !== false : true}
      initial={plain(data)}
      page={plain(page)}
      more={plain(more)}
      locked={locked}
      stored={plain(stored)}
      draft={draft._status === 'draft'}
    />
  )
}
