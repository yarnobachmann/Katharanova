/** Words typed outside their own page: only for items without an editor of their own. Safe to use in the browser. */
export const cardFields: Record<string, { fields: string[]; drafts: boolean }> = {
  // Only the menu name; the rest of a treatment is edited on its own page.
  treatments: { fields: ['navLabel'], drafts: true },
  'pricing-items': { fields: ['title', 'price', 'description', 'ctaLabel', 'features'], drafts: false },
  faqs: { fields: ['question', 'answer'], drafts: false }
}

/** "workshops.3.title" or "pricing-items.2.features.0" */
export function cardPath(path: string) {
  const [collection = '', id, field = '', index] = path.split('.')
  const known = Object.hasOwn(cardFields, collection) ? cardFields[collection]! : undefined
  if (!known || !known.fields.includes(field) || !/^\d{1,9}$/.test(id || '')) return undefined
  return { collection, id: Number(id), field, index: index === undefined ? undefined : Number(index), drafts: known.drafts }
}

const lists: Record<string, string> = { items: 'pricing-items', faqItems: 'faqs' }

/** The cards' data with the typed words laid over it. */
export function overlayCards(more: any, cards: Record<string, string> = {}) {
  const changes = Object.entries(cards)
  if (!changes.length) return more
  return Object.fromEntries(Object.entries(more).map(([name, docs]) => [name, (docs as any[]).map((doc) => {
    let result = doc
    for (const [path, value] of changes) {
      const card = cardPath(path)
      if (!card || card.collection !== lists[name] || card.id !== doc.id) continue
      if (card.index === undefined) result = { ...result, [card.field]: value }
      else result = { ...result, [card.field]: result[card.field].map((row: any, i: number) => (i === card.index ? (typeof row === 'string' ? value : { ...row, label: value }) : row)) }
    }
    return result
  })]))
}
