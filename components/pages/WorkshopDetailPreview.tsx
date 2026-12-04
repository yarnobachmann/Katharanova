'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import { ArrowLeft, CalendarHeart, Clock, MapPin, Tag, Users } from 'lucide-react'
import Link from 'next/link'

import { PickImage, R, T } from '@/components/editable/Editable'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { workshopDateLabel } from '@/lib/format'
import { normalizeWorkshop } from '@/lib/live-preview'
import type { Workshop } from '@/lib/types'

export function WorkshopDetailPreview({ workshop: initialWorkshop, slot }: { workshop: Workshop; slot?: React.ReactNode }) {
  const workshop = usePayloadLivePreview({
    collectionSlug: 'workshops',
    initialData: initialWorkshop,
    normalize: normalizeWorkshop
  })

  return (
    <main>
      <section className="page-hero">
        <img src="/assets/logo-phoenix-mark.png" alt="" aria-hidden="true" className="page-hero-mark" />
        <div className="container-text">
          <Link href="/workshops" className="back-link"><ArrowLeft size={16} /> <T k="texts.backLink" v={(workshop as any).texts?.backLink || 'Terug naar workshops'} /></Link>
          <div className="article-hero-meta">
            <span className="badge badge-gold"><CalendarHeart size={15} />{workshop.date ? workshopDateLabel(workshop.date, workshop.dateLabel || 'Op aanvraag') : <T k="dateLabel" v={workshop.dateLabel || 'Op aanvraag'} />}</span>
          </div>
          <h1><T k="title" v={workshop.title} /></h1>
          <p className="lead"><T k="excerpt" v={workshop.excerpt} /></p>
        </div>
      </section>
      <div className="container article-image-wrap"><ImageFrame src={workshop.image} alt={workshop.title} ratio="21 / 9" tone={workshop.tone === 'cream' ? 'sand' : workshop.tone} /><PickImage k="image" /></div>
      <section className="section workshop-detail">
        <div className="container grid-2 treatment-layout">
          <article className="article-body">
            <R k="content" v={workshop.content || workshop.excerpt} />
          </article>
          <aside className="sticky side-stack">
            <Card tone="cream" className="workshop-detail-card">
              <h3><T k="texts.practicalTitle" v={(workshop as any).texts?.practicalTitle || 'Praktisch'} /></h3>
              <dl className="workshop-meta workshop-meta-detail">
                <div><MapPin size={16} /><dt><T k="texts.locationLabel" v={(workshop as any).texts?.locationLabel || 'Locatie'} /></dt><dd><T k="location" v={workshop.location} /></dd></div>
                <div><Clock size={16} /><dt><T k="texts.durationTitle" v={(workshop as any).texts?.durationTitle || 'Duur'} /></dt><dd><T k="durationLabel" v={workshop.durationLabel} /></dd></div>
                <div><Users size={16} /><dt><T k="texts.spotsTitle" v={(workshop as any).texts?.spotsTitle || 'Plekken'} /></dt><dd><T k="spotsLabel" v={workshop.spotsLabel} /></dd></div>
                <div><Tag size={16} /><dt><T k="texts.priceTitle" v={(workshop as any).texts?.priceTitle || 'Prijs'} /></dt><dd><T k="price" v={workshop.price} /></dd></div>
              </dl>
              <Button href="/contact" fullWidth><T k="texts.signupButton" v={(workshop as any).texts?.signupButton || 'Aanmelden'} /></Button>
            </Card>
          </aside>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(workshop as any).layout} />}
    </main>
  )
}

