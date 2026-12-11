/** Bold in plain text fields: **these words** are stored with two stars around them. */
import type { ReactNode } from 'react'

const marked = /\*\*([^*]+)\*\*/g

/** The words without the stars, for places that cannot show bold: page titles, search results, image descriptions. */
export const plain = (value: string) => value.replace(marked, '$1')

/** The text as visitors see it. Anything without stars is returned unchanged. */
export function bold(value: ReactNode): ReactNode {
  if (typeof value !== 'string') return value
  const parts = value.split(marked)
  if (parts.length === 1) return value
  // One element around it all, so a flex row does not see separate pieces. An own tag, so no site style hits it.
  const Wrap = 'kn-t' as unknown as 'span'
  return <Wrap>{parts.map((part, index) => (index % 2 ? <strong className="kn-b" key={index}>{part}</strong> : part))}</Wrap>
}

/** For the typing spot in the page editor. */
export const boldHtml = (value: string) => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(marked, '<strong class="kn-b">$1</strong>')

/** Reads a typing spot back into text with stars. */
export function readBold(element: Node): string {
  const runs: { text: string; heavy: boolean }[] = []
  const add = (text: string, heavy: boolean) => {
    const last = runs[runs.length - 1]
    if (last && last.heavy === heavy) last.text += text
    else runs.push({ text, heavy })
  }
  const walk = (node: any, heavy: boolean) => {
    if (node.nodeType === 3) return add(node.nodeValue || '', heavy)
    if (node.nodeName === 'BR') return add('\n', false)
    // Browsers start a new line with a div or paragraph.
    if ((node.nodeName === 'DIV' || node.nodeName === 'P') && node.previousSibling) add('\n', false)
    const weight = node.style?.fontWeight
    const now = weight ? weight === 'bold' || Number(weight) >= 600 : heavy || node.nodeName === 'B' || node.nodeName === 'STRONG'
    node.childNodes.forEach((child: any) => walk(child, now))
  }
  element.childNodes.forEach((child) => walk(child, false))
  return runs.map(({ text, heavy }) => {
    if (!heavy) return text
    // The stars go around the words themselves, line by line, never around spaces.
    return text.split('\n').map((line) => line.replace(/^(\s*)(.*?)(\s*)$/, (_, before, words, after) => (words ? `${before}**${words}**${after}` : line))).join('\n')
  }).join('').replace(/\u00a0/g, ' ')
}
