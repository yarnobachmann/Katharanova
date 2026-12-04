import { cardPath } from './cards'

export const isText = (value: unknown): value is string => typeof value === 'string' && value.length <= 20000

/** Words typed on cards go to the item each card shows. */
export async function saveCards(payload: any, cards: unknown, publish: boolean, access: object) {
  const docs = new Map<string, { collection: string; id: number; drafts: boolean; changes: { field: string; index?: number; value: string }[] }>()
  for (const [path, value] of Object.entries(cards && typeof cards === 'object' ? cards : {})) {
    const card = cardPath(path)
    // Items without concepts are only written when publishing.
    if (!card || !isText(value) || !value || (!card.drafts && !publish)) continue
    const name = `${card.collection}.${card.id}`
    const doc = docs.get(name) || { collection: card.collection, id: card.id, drafts: card.drafts, changes: [] }
    doc.changes.push({ field: card.field, index: card.index, value })
    docs.set(name, doc)
  }
  for (const { collection, id, drafts, changes } of docs.values()) {
    const read = (draft: boolean) => payload.findByID({ collection, id, depth: 0, draft, ...access })
    const changed = (current: any) => {
      const data: Record<string, any> = {}
      for (const { field, index, value } of changes) {
        if (index === undefined) data[field] = value
        else data[field] = (data[field] || current[field] || []).map((row: any, i: number) => (i === index ? { ...row, label: value } : row))
      }
      return data
    }
    const write = (data: object, draft: boolean) => payload.update({ collection, id, data, draft, ...access })

    if (!drafts) {
      await write(changed(await read(false)), false)
      continue
    }
    const latest = await read(true)
    if (!publish) {
      await write({ ...changed(latest), _status: 'draft' }, true)
      continue
    }
    const live = await read(false)
    // Publishing a word on a card must not publish the item's own unfinished concept along with it.
    const pending = latest._status === 'draft' && latest.updatedAt !== live.updatedAt
    if (!pending) {
      await write({ ...changed(live), _status: 'published' }, false)
      continue
    }
    const whole = ({ id: _id, createdAt: _created, updatedAt: _updated, ...doc }: any) => doc
    await write({ ...whole(live), ...changed(live), _status: 'published' }, false)
    // Keep a concept only when something besides these words was still waiting.
    const text = (doc: any) => JSON.stringify({ ...whole(doc), ...changed(doc), _status: '' })
    if (text(live) !== text(latest)) await write({ ...whole(latest), ...changed(latest), _status: 'draft' }, true)
  }
}
