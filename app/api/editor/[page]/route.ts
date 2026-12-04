import { NextResponse } from 'next/server'
import { createLocalReq, updateOperationGlobal } from 'payload'

import { blockTypes, mediaId } from '@/lib/editor/blocks'
import { type Field, fieldsFor, icons, key, target } from '@/lib/editor/pages'
import { isText, saveCards } from '@/lib/editor/saveCards'
import { saveGallery } from '@/lib/editor/saveGallery'
import { serverUrl } from '@/lib/env'
import { getPayloadClient } from '@/lib/payload/client'
import { safeHref } from '@/lib/safeUrl'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })
const textNodes = ['root', 'paragraph', 'heading', 'quote', 'list', 'listitem', 'link', 'autolink', 'text', 'linebreak', 'upload', 'horizontalrule']

/** Stored text may only hold known parts and ordinary links. */
function safeText(node: any, depth = 0): boolean {
  if (!node || depth > 30 || !textNodes.includes(node.type)) return false
  if ((node.type === 'link' || node.type === 'autolink') && node.fields?.linkType !== 'internal' && !safeHref(node.fields?.url, '')) return false
  return (node.children ?? []).every((child: any) => safeText(child, depth + 1))
}

function layoutProblem(layout: unknown): string | undefined {
  if (!Array.isArray(layout) || layout.length > 100) return 'De blokken zijn niet leesbaar.'
  for (const block of layout) {
    if (!blockTypes.includes(block?.blockType)) return 'Onbekend blok.'
    if (block.body && !safeText(block.body.root)) return 'Een tekst bevat een link of onderdeel dat niet mag.'
    if (block.href && !safeHref(block.href, '')) return 'Een knop heeft een link die niet mag.'
  }
}

/** The value ready to store. Undefined leaves the field as it is. */
function clean(field: Field, value: any): unknown {
  switch (field.type) {
    case 'image':
      return mediaId(value)
    case 'rich':
      if (!value?.root || !safeText(value.root)) throw new Error(`${field.label}: deze tekst kan niet worden opgeslagen.`)
      return value
    case 'labels':
      if (!Array.isArray(value)) return undefined
      return value.filter((row) => isText(row?.label) && row.label.trim()).map((row) => ({ label: row.label }))
    case 'list': {
      if (!Array.isArray(value)) return undefined
      const items = field.items!
      const ordered = ['heroMetaItems', 'methodSteps', 'carouselItems', 'textBlocks', 'contactCards'].includes(field.name)
      return value
        .map((row) => Object.fromEntries(items.map((entry) => {
          const raw = row?.[entry.name]
          if (entry.type === 'image') return [entry.name, mediaId(raw)]
          if (entry.type === 'icon') return [entry.name, icons.some((icon) => icon.value === raw) ? raw : 'sparkles']
          return [entry.name, isText(raw) ? raw : '']
        })))
        // Empty rows are left out.
        .filter((row) => items.some((entry) => entry.type !== 'icon' && row[entry.name]))
        .map((row, order) => (ordered ? { ...row, order } : row))
    }
    default:
      if (!isText(value)) return undefined
      if (field.name.endsWith('Href') && value && !safeHref(value, '')) throw new Error('Een knop heeft een link die niet mag.')
      return value
  }
}

/** Saves one page. Only the fields its editor offers can be written. */
export async function PUT(request: Request, { params }: { params: Promise<{ page: string }> }) {
  // Payload's CSRF list does not cover our own routes, so the sender is checked here.
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(serverUrl).origin) return fail('Verkeerde afzender.', 403)
  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return fail('Log opnieuw in.', 401)

  const found = target((await params).page)
  if (!found) return fail('Onbekende pagina.', 404)

  const raw = await request.text()
  if (raw.length > 1_000_000) return fail('Te groot.', 413)
  let body: any
  try { body = JSON.parse(raw) } catch { return fail('Niet leesbaar.', 400) }
  const problem = layoutProblem(body?.layout)
  if (problem) return fail(problem, 400)

  const publish = body.publish === true
  // An automatic save keeps updating one concept instead of filling the version history.
  const autosave = !publish && body.auto === true
  const values = body.values || {}
  const access = { user, overrideAccess: false }

  try {
    const current = 'global' in found
      ? await payload.findGlobal({ slug: found.global, draft: true, depth: 0, ...access })
      : await payload.findByID({ collection: found.collection, id: found.id, draft: true, depth: 0, ...access })
    const data: Record<string, any> = { layout: body.layout, _status: publish ? 'published' : 'draft' }

    for (const field of fieldsFor(found)) {
      if (!Object.hasOwn(values, key(field.name))) continue
      const value = clean(field, values[key(field.name)])
      if (value === undefined) continue
      const [first, second] = field.name.split('.') as [string, string?]
      // A group is written as a whole.
      if (second) data[first] = { ...current[first], ...data[first], [second]: value }
      else data[first] = value
    }

    if (values.texts && typeof values.texts === 'object') {
      // Fixed words on the page, such as button labels.
      const words = Object.entries(values.texts).filter(([name, value]) => /^[a-zA-Z]{1,40}$/.test(name) && isText(value))
      data.texts = { ...current.texts, ...Object.fromEntries(words) }
    }

    if (publish && current.texts?.isNew) data.texts = { ...current.texts, ...data.texts, isNew: '' }

    if ('global' in found && autosave) {
      // updateGlobal has no autosave option, so the operation behind it is called.
      const globalConfig = payload.globals.config.find((entry: any) => entry.slug === found.global)
      await updateOperationGlobal({ slug: found.global, data, draft: true, autosave, globalConfig, overrideAccess: false, req: await createLocalReq({ user }, payload) } as any)
    } else if ('global' in found) await payload.updateGlobal({ slug: found.global, data, draft: !publish, ...access })
    else await payload.update({ collection: found.collection, id: found.id, data, draft: !publish, autosave, ...access })
    await saveCards(payload, values.cards, publish, access)
    if (publish && 'global' in found && found.global === 'gallery-page' && Array.isArray(values.galleryPhotos)) await saveGallery(payload, values.galleryPhotos, access)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Opslaan is niet gelukt.', 400)
  }
  return NextResponse.json({ ok: true })
}
