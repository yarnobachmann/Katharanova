import { bold } from '@/lib/bold'
import type { ReactNode } from 'react'

import { RichTextRenderer } from '@/components/cms/RichTextRenderer'
import { Button } from '@/components/ui/Button'
import { mediaUrl } from '@/lib/live-preview'
import { safeHref } from '@/lib/safeUrl'

import './blocks.css'

function Picture({ value }: { value: any }) {
  const media = mediaUrl(value, '', false)
  const src = typeof media === 'string' ? media : media?.src
  return src ? <img src={src} alt={value?.alt || ''} loading="lazy" /> : null
}

/** One block, drawn the same on the site and in the editor. `text` replaces the stored text while typing. */
export function Block({ block, text }: { block: any; text?: ReactNode }) {
  const heading = block.heading ? <h2>{bold(block.heading)}</h2> : null
  const body = <div className="kn-block-text">{text ?? <RichTextRenderer content={block.body} />}</div>

  switch (block.blockType) {
    case 'text':
      return <div className="container-text">{heading}{body}</div>
    case 'image':
      return (
        <figure className="container kn-block-image">
          {heading}
          <Picture value={block.image} />
          {block.caption ? <figcaption>{bold(block.caption)}</figcaption> : null}
        </figure>
      )
    case 'gallery':
      return (
        <div className="container">
          {heading}
          <div className="kn-block-gallery">
            {(block.images || []).map((image: any, index: number) => <Picture key={image?.id ?? index} value={image} />)}
          </div>
        </div>
      )
    case 'columns':
      return (
        <div className={`container kn-block-columns ${block.imageLeft ? 'kn-image-left' : ''}`}>
          <div>{heading}{body}</div>
          <div className="kn-block-image"><Picture value={block.image} /></div>
        </div>
      )
    case 'quote':
      return block.quote ? <blockquote className="container-text kn-block-quote"><p>&ldquo;{bold(block.quote)}&rdquo;</p></blockquote> : null
    case 'button':
      return (
        <div className="container-text kn-block-button">
          {heading}
          {block.label && block.href ? <Button href={safeHref(block.href)} size="lg">{bold(block.label)}</Button> : null}
        </div>
      )
    default:
      return null
  }
}

export function PageBlocks({ blocks }: { blocks?: any[] | null }) {
  return <>{(blocks || []).map((block, index) => <section key={block.id ?? index} className="section-tight kn-block"><Block block={block} /></section>)}</>
}
