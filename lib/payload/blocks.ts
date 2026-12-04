import type { Block, CollectionConfig, Field, GlobalConfig } from 'payload'

const heading: Field = { name: 'heading', label: 'Titel (optioneel)', type: 'text' }
const image: Field = { name: 'image', label: 'Afbeelding', type: 'upload', relationTo: 'media' }
const body: Field = { name: 'body', label: 'Tekst', type: 'richText' }

const block = (slug: string, label: string, fields: Field[]): Block => ({
  slug,
  labels: { singular: label, plural: label },
  fields
})

/** The extra parts an editor can drag onto a page. */
const blocks: Block[] = [
  block('text', 'Tekst', [heading, body]),
  block('image', 'Afbeelding', [heading, image, { name: 'caption', label: 'Onderschrift', type: 'text' }]),
  block('gallery', 'Fotorij', [heading, { name: 'images', label: 'Afbeeldingen', type: 'upload', relationTo: 'media', hasMany: true }]),
  block('columns', 'Tekst naast foto', [heading, body, image, { name: 'imageLeft', label: 'Foto links', type: 'checkbox' }]),
  block('quote', 'Quote', [{ name: 'quote', label: 'Quote', type: 'textarea' }]),
  block('button', 'Knop', [heading, { name: 'label', label: 'Knoptekst', type: 'text' }, { name: 'href', label: 'Link', type: 'text' }])
]

const layoutField: Field = {
  name: 'layout',
  label: 'Extra blokken',
  type: 'blocks',
  labels: { singular: 'Blok', plural: 'Blokken' },
  admin: { initCollapsed: true, description: 'Eigen blokken onder de vaste inhoud van deze pagina.' },
  blocks
}

export const withLayout = <T extends GlobalConfig | CollectionConfig>(config: T): T => ({
  ...config,
  fields: [...config.fields, layoutField, { name: 'texts', type: 'json', admin: { hidden: true } }]
})
