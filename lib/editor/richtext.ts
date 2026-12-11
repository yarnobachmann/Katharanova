/** Translates between the stored (Lexical) text and the HTML the on-page editor types in. */
import { safeHref } from '../safeUrl'

const BOLD = 1, ITALIC = 2, STRIKE = 4, UNDERLINE = 8, CODE = 16
const marks: [number, string][] = [[BOLD, 'strong'], [ITALIC, 'em'], [STRIKE, 's'], [UNDERLINE, 'u'], [CODE, 'code']]
const tagMarks: Record<string, number> = { STRONG: BOLD, B: BOLD, EM: ITALIC, I: ITALIC, S: STRIKE, STRIKE, DEL: STRIKE, U: UNDERLINE, CODE }
const containers = ['root', 'paragraph', 'heading', 'quote', 'list', 'listitem', 'link', 'autolink']

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** False when the text holds something the page editor would lose, such as an embedded upload or a table. */
export function editable(state: any): boolean {
  const ok = (node: any): boolean => {
    if (node.type === 'text') return !((node.format ?? 0) & ~31)
    if (node.type === 'linebreak' || node.type === 'horizontalrule') return true
    if (!containers.includes(node.type)) return false
    // Alignment and indents have no place in the page editor either (list entries indent by nesting).
    if ((typeof node.format === 'string' && node.format) || (node.indent > 0 && node.type !== 'listitem')) return false
    if (node.type === 'link' && node.fields?.linkType === 'internal') return false
    if (node.type === 'list' && node.listType === 'check') return false
    return (node.children ?? []).every(ok)
  }
  return !state?.root || ok(state.root)
}

/** Plain text as paragraphs. */
export const plainToHtml = (value: string) => value.split(/\n{2,}/).filter((part) => part.trim()).map((part) => `<p>${escape(part.trim()).replace(/\n/g, '<br>')}</p>`).join('')

export function lexicalToHtml(state: any): string {
  const render = (node: any): string => {
    if (node.type === 'text') {
      return marks.reduce((html, [bit, tag]) => ((node.format ?? 0) & bit ? `<${tag}>${html}</${tag}>` : html), escape(node.text ?? ''))
    }
    if (node.type === 'linebreak') return '<br>'
    if (node.type === 'horizontalrule') return '<hr>'
    const inner = (node.children ?? []).map(render).join('')
    switch (node.type) {
      case 'paragraph': return `<p>${inner}</p>`
      case 'heading': return `<${node.tag}>${inner}</${node.tag}>`
      case 'quote': return `<blockquote><p>${inner}</p></blockquote>`
      case 'list': return `<${node.tag}>${inner}</${node.tag}>`
      case 'listitem': return (node.children ?? []).some((child: any) => child.type === 'list') ? `<li>${inner}</li>` : `<li><p>${inner}</p></li>`
      case 'link':
      case 'autolink': return `<a href="${escape(node.fields?.url ?? '')}">${inner}</a>`
      default: return inner
    }
  }
  return (state?.root?.children ?? []).map(render).join('')
}

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }
const element = (type: string, children: any[], extra: object = {}) => ({ ...base, type, children, ...extra })

/** Runs in the browser. Anything not listed here is reduced to its plain text. */
export function htmlToLexical(html: string, Parser: typeof DOMParser = DOMParser) {
  const body = new Parser().parseFromString(`<body>${html}</body>`, 'text/html').body

  const inline = (node: Node, format: number): any[] => {
    if (node.nodeType === 3) {
      const text = node.textContent ?? ''
      return text ? [{ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 }] : []
    }
    const tag = (node as Element).tagName
    if (tag === 'BR') return [{ type: 'linebreak', version: 1 }]
    const children = Array.from(node.childNodes).flatMap(child => inline(child, format | (tagMarks[tag] ?? 0)))
    const url = tag === 'A' ? safeHref((node as Element).getAttribute('href'), '') : undefined
    return url ? [element('link', children, { version: 3, fields: { linkType: 'custom', url, newTab: false } })] : children
  }

  /** The text of a quote or list entry, with its inner paragraphs joined by line breaks. */
  const joined = (nodes: Node[]) => nodes.reduce<any[]>((all, node) => {
    const part = (node as Element).tagName === 'P' ? Array.from(node.childNodes).flatMap(child => inline(child, 0)) : inline(node, 0)
    if ((node as Element).tagName === 'P' && all.length) all.push({ type: 'linebreak', version: 1 })
    return all.concat(part)
  }, [])

  const list = (node: Element): any => {
    const ordered = node.tagName === 'OL'
    const items: any[] = []
    for (const item of Array.from(node.children)) {
      const nested = Array.from(item.children).filter(child => child.tagName === 'UL' || child.tagName === 'OL')
      const own = joined(Array.from(item.childNodes).filter(child => !nested.includes(child as Element)))
      if (own.length || !nested.length) items.push(element('listitem', own, { value: items.length + 1 }))
      for (const child of nested) items.push(element('listitem', [list(child)], { value: items.length + 1 }))
    }
    return element('list', items, { listType: ordered ? 'number' : 'bullet', tag: ordered ? 'ol' : 'ul', start: 1 })
  }

  const blocks: any[] = []
  let loose: any[] = []
  const paragraph = (children: any[]) => element('paragraph', children, { textFormat: 0, textStyle: '' })
  const flush = () => { if (loose.length) blocks.push(paragraph(loose)); loose = [] }
  for (const node of Array.from(body.childNodes)) {
    const tag = (node as Element).tagName
    const children = () => Array.from(node.childNodes).flatMap(child => inline(child, 0))
    if (tag === 'P') { flush(); blocks.push(paragraph(children())) }
    else if (/^H[1-6]$/.test(tag ?? '')) { flush(); blocks.push(element('heading', children(), { tag: tag.toLowerCase() })) }
    else if (tag === 'HR') { flush(); blocks.push({ type: 'horizontalrule', version: 1 }) }
    else if (tag === 'UL' || tag === 'OL') { flush(); blocks.push(list(node as Element)) }
    else if (tag === 'BLOCKQUOTE') { flush(); blocks.push(element('quote', joined(Array.from(node.childNodes)))) }
    else loose.push(...inline(node, 0))
  }
  flush()
  return { root: element('root', blocks.length ? blocks : [paragraph([])]) }
}
