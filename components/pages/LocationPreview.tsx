'use client'

import { plain } from '@/lib/bold'
import { PageBlocks } from '@/components/blocks/PageBlocks'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { useRef, useState } from 'react'

import { PickImage, R, T } from '@/components/editable/Editable'
import { Reveal } from '@/components/Reveal'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Button } from '@/components/ui/Button'
import { imageObjectPosition, imageSrc } from '@/components/ui/ImageFrame'
import { PageHero } from '@/components/ui/PageHero'
import { normalizeLocationPage } from '@/lib/live-preview'

export function LocationPreview({ page: initialPage, slot }: { page: any; slot?: React.ReactNode }) {
  const page = usePayloadLivePreview({
    globalSlug: 'location-page',
    initialData: initialPage,
    normalize: normalizeLocationPage
  })
  const carouselItems = Array.isArray(page.carouselItems) ? page.carouselItems.filter((item: any) => item?.image) : []
  const textBlocks = Array.isArray(page.textBlocks) ? page.textBlocks.filter((block: any) => block?.title || block?.text) : []

  return (
    <main>
      <PageHero {...page.hero} />
      <section className="section location-section">
        <div className="container location-layout">
          <Reveal className="location-copy" variant="section">
            <span className="location-kicker"><MapPin size={18} /> <T k="texts.kicker" v={page.texts?.kicker || 'Praktijkruimte'} /></span>
            <h2><T k="introTitle" v={page.introTitle || 'Welkom in de praktijk'} /></h2>
            <R k="intro" v={page.intro} />
          </Reveal>
          {carouselItems.length ? <LocationCarousel items={carouselItems} title={page.hero?.title || 'Locatie'} /> : null}
        </div>
      </section>
      {textBlocks.length ? (
        <section className="section-tight location-text-section section-after-soft-separator">
          <div className="container location-text-grid">
            {textBlocks.map((block: any, index: number) => (
              <Reveal className="location-text-block" key={index} variant="cards">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3><T k={`textBlocks.${index}.title`} v={block.title} /></h3>
                <p><T k={`textBlocks.${index}.text`} v={block.text} /></p>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
      {slot ?? <PageBlocks blocks={(page as any).layout} />}
      {page.cta?.title ? (
        <section className="section-tight location-cta">
          <div className="container-text">
            <Reveal className="location-cta-inner" variant="section">
              <h2><T k="cta.title" v={page.cta.title} /></h2>
              {page.cta.text ? <p><T k="cta.text" v={page.cta.text} /></p> : null}
              <div className="location-cta-actions">
                {page.cta.primaryLabel && page.cta.primaryHref ? <Button href={page.cta.primaryHref}><T k="cta.primaryLabel" v={page.cta.primaryLabel} /></Button> : null}
                {page.cta.secondaryLabel && page.cta.secondaryHref ? <Button href={page.cta.secondaryHref} variant="ghost"><T k="cta.secondaryLabel" v={page.cta.secondaryLabel} /></Button> : null}
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}
    </main>
  )
}

function LocationCarousel({ items, title }: { items: any[]; title: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const scrollToIndex = (index: number) => {
    const nextIndex = Math.max(0, Math.min(items.length - 1, index))
    const slide = trackRef.current?.children[nextIndex] as HTMLElement | undefined
    slide?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    setActiveIndex(nextIndex)
  }

  const updateActiveIndex = () => {
    const track = trackRef.current
    if (!track) return
    const nextIndex = Math.round(track.scrollLeft / Math.max(1, track.clientWidth))
    setActiveIndex(Math.max(0, Math.min(items.length - 1, nextIndex)))
  }

  return (
    <Reveal className="location-carousel" variant="section">
      <div className="location-carousel-frame">
        <div className="location-carousel-track" ref={trackRef} onScroll={updateActiveIndex} tabIndex={0} aria-label="Locatie afbeeldingen">
          {items.map((item, index) => {
            const src = imageSrc(item.image)
            const objectPosition = imageObjectPosition(item.image)

            if (!src) return null

            return (
              <figure className="location-slide" key={`${src}-${index}`}>
                <img
                  src={src}
                  alt={plain(item.caption || `${title} afbeelding ${index + 1}`)}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  style={objectPosition ? { objectPosition } : undefined}
                />
                {item.caption ? <figcaption><T k={`carouselItems.${index}.caption`} v={item.caption} /></figcaption> : null}
                <PickImage k={`carouselItems.${index}.image`} />
              </figure>
            )
          })}
        </div>
        {items.length > 1 ? (
          <div className="location-carousel-controls">
            <button type="button" aria-label="Vorige afbeelding" onClick={() => scrollToIndex(activeIndex - 1)}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" aria-label="Volgende afbeelding" onClick={() => scrollToIndex(activeIndex + 1)}>
              <ChevronRight size={20} />
            </button>
          </div>
        ) : null}
      </div>
      {items.length > 1 ? (
        <div className="location-carousel-dots" aria-label="Afbeelding kiezen">
          {items.map((item, index) => (
            <button
              type="button"
              key={`${imageSrc(item.image) || index}-dot-${index}`}
              className={activeIndex === index ? 'active' : ''}
              aria-label={`Toon afbeelding ${index + 1}`}
              aria-current={activeIndex === index}
              onClick={() => scrollToIndex(index)}
            />
          ))}
        </div>
      ) : null}
    </Reveal>
  )
}
