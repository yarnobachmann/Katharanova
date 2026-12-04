import { mediaId } from './blocks'
import { isText } from './saveCards'

/** The gallery as it is in the editor: new photos are added, taken out photos are hidden (not deleted). */
export async function saveGallery(payload: any, rows: any[], access: object) {
  const shown = await payload.find({ collection: 'gallery-photos', depth: 0, limit: 100, where: { active: { equals: true } }, ...access })
  const known = new Set(shown.docs.map((doc: any) => doc.id))
  const kept = new Set()
  for (const [order, row] of rows.slice(0, 100).entries()) {
    const image = mediaId(row?.image)
    const caption = isText(row?.caption) ? row.caption : ''
    const data = { caption, order, title: caption || 'Foto', ...(image ? { image } : {}) }
    if (known.has(row?.id)) {
      kept.add(row.id)
      await payload.update({ collection: 'gallery-photos', id: row.id, data, ...access })
    } else if (image) await payload.create({ collection: 'gallery-photos', data: { ...data, active: true }, ...access })
  }
  for (const id of known) if (!kept.has(id)) await payload.update({ collection: 'gallery-photos', id, data: { active: false }, ...access })
}
