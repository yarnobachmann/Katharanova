'use client'

/**
 * Click-to-edit parts. On the public site they print the value and nothing else;
 * inside the page editor the same spot can be typed in or clicked.
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { RichTextRenderer } from '@/components/cms/RichTextRenderer'
import { bold, boldHtml, readBold } from '@/lib/bold'
import { lexicalToHtml } from '@/lib/editor/richtext'

export type Editing = {
  set: (path: string, value: string) => void
  pickImage: (path: string) => void
  /** Takes one row out of a list, such as a photo. */
  remove: (list: string, index: number) => void
  /** Rich texts that hold formatting typing would lose. */
  locked: string[]
}

export const EditContext = createContext<Editing | null>(null)

/** Keeps clicks and keys inside the text, so the page editor around it does not react. */
const keep = {
  onClick: (event: React.MouseEvent) => { event.preventDefault(); event.stopPropagation() },
  onPointerDown: (event: React.PointerEvent) => event.stopPropagation(),
  onKeyDown: (event: React.KeyboardEvent) => event.stopPropagation()
}

/** An own tag, so the site's styles for spans never apply to the typing spot. */
const Spot = 'kn-t' as unknown as 'span'

/** Where the bold button stands: just above the text being typed in. */
function useBoldButton(ref: React.RefObject<HTMLElement | null>) {
  const [at, setAt] = useState<{ top: number; left: number }>()
  const show = () => {
    const element = ref.current!
    const box = element.getBoundingClientRect()
    const view = element.ownerDocument.defaultView!
    setAt({ top: Math.max(0, box.top + view.scrollY - 46), left: box.left + view.scrollX })
  }
  const button = at && ref.current ? createPortal(
    <button
      type="button"
      className="kn-bold"
      style={at}
      title="Selecteer woorden en klik, of druk Ctrl+B"
      {...keep}
      // Keeps the selection in the text.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); ref.current!.ownerDocument.execCommand('bold') }}
    >
      <b>B</b> Vet
    </button>,
    ref.current.ownerDocument.body
  ) : null
  return { show, hide: () => setAt(undefined), button }
}

/** The text is put in by hand, so React never moves the cursor while someone types. */
function TypingSpot({ value, onDone }: { value: string; onDone: (value: string) => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const element = ref.current
    if (element && element !== element.ownerDocument.activeElement && readBold(element) !== value) element.innerHTML = boldHtml(value)
  }, [value])
  const { show, hide, button } = useBoldButton(ref)
  const type = (command: string, text?: string) => ref.current!.ownerDocument.execCommand(command, false, text)
  return (
    <>
      <Spot
        {...keep}
        ref={ref}
        className="kn-type"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Typ hier"
        // Only words, line breaks and bold: no other formatting can get in.
        onKeyDown={(event) => {
          event.stopPropagation()
          if (event.key === 'Enter') { event.preventDefault(); type('insertLineBreak') }
          if ((event.ctrlKey || event.metaKey) && ['i', 'u'].includes(event.key.toLowerCase())) event.preventDefault()
        }}
        onPaste={(event) => { event.preventDefault(); type('insertText', event.clipboardData.getData('text/plain')) }}
        onDrop={(event) => event.preventDefault()}
        onFocus={show}
        onBlur={(event) => { hide(); const next = readBold(event.currentTarget).trim(); if (next !== value) onDone(next) }}
      />
      {button}
    </>
  )
}

export function T({ k, v }: { k: string; v?: string | null }) {
  const editing = useContext(EditContext)
  if (!editing) return <>{bold(v)}</>
  return <TypingSpot value={v || ''} onDone={(next) => editing.set(k, next)} />
}

function RichSpot({ value, onDone }: { value: any; onDone: (html: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const html = lexicalToHtml(value)
  useEffect(() => {
    const element = ref.current
    if (element && !element.contains(element.ownerDocument.activeElement) && element !== element.ownerDocument.activeElement) element.innerHTML = html
  }, [html])
  const { show, hide, button } = useBoldButton(ref)
  return (
    <>
      <div
        {...keep}
        ref={ref}
        className="kn-type kn-type-rich"
        contentEditable
        suppressContentEditableWarning
        onFocus={show}
        onBlur={(event) => { hide(); if (event.currentTarget.innerHTML !== html) onDone(event.currentTarget.innerHTML) }}
      />
      {button}
    </>
  )
}

/** A longer text with paragraphs, lists and links. */
export function R({ k, v }: { k: string; v: any }) {
  const editing = useContext(EditContext)
  if (!editing || editing.locked.includes(k)) return <RichTextRenderer content={v} />
  return <RichSpot value={v} onDone={(html) => editing.set(k, html)} />
}

/** A button on top of a picture to choose another one. */
export function PickImage({ k }: { k: string }) {
  const editing = useContext(EditContext)
  if (!editing) return null
  return (
    <button type="button" className="kn-pick" {...keep} onClick={(event) => { event.preventDefault(); event.stopPropagation(); editing.pickImage(k) }}>
      Foto wijzigen
    </button>
  )
}
