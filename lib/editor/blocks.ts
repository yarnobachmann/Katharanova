/** Stored blocks to editor data and back. Safe to use in the browser. */
import { editable, htmlToLexical, lexicalToHtml } from './richtext'

export const blockTypes = ['text', 'image', 'gallery', 'columns', 'quote', 'button']
const withBody = (type: string) => type === 'text' || type === 'columns'

export const mediaId = (value: any): number | null => (typeof value === 'number' ? value : typeof value?.id === 'number' ? value.id : null)

export function toEditorBlock(block: any, index: number) {
  const { blockType: type, body, ...rest } = block
  const props: Record<string, any> = { ...rest, id: block.id || `${type}-${index}`, heading: block.heading || '' }
  if (withBody(type)) {
    props._body = body ?? null
    props.bodyLocked = !editable(body)
    props.body = props.bodyLocked ? '' : lexicalToHtml(body)
  }
  if (type === 'columns') props.imageLeft = Boolean(block.imageLeft)
  return { type: type as string, props }
}

/** The block ready to save. Text that was not touched keeps its original form. */
export function toStoredBlock({ type, props }: { type: string; props: Record<string, any> }) {
  const block: Record<string, any> = { blockType: type, id: props.id, heading: props.heading || null }
  if (withBody(type)) {
    const html = typeof props.body === 'string' ? props.body : ''
    const untouched = props.bodyLocked || html === lexicalToHtml(props._body)
    block.body = untouched ? props._body : html && html !== '<p></p>' ? htmlToLexical(html) : null
  }
  if (type === 'image' || type === 'columns') block.image = mediaId(props.image)
  if (type === 'image') block.caption = props.caption || null
  if (type === 'gallery') block.images = (props.images || []).map(mediaId).filter(Boolean)
  if (type === 'columns') block.imageLeft = Boolean(props.imageLeft)
  if (type === 'quote') block.quote = props.quote || null
  if (type === 'button') Object.assign(block, { label: props.label || null, href: props.href || null })
  return block
}
