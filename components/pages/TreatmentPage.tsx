'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import * as Icons from 'lucide-react'

import { PickImage, R, T } from '@/components/editable/Editable'
import { Reveal } from '@/components/Reveal'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { PageHero } from '@/components/ui/PageHero'
import { normalizeTreatment } from '@/lib/live-preview'
import type { Treatment } from '@/lib/types'

export function TreatmentPageTemplate({ treatment: initialTreatment, slot }: { treatment: Treatment; slot?: React.ReactNode }) {
  const treatment = usePayloadLivePreview({
    collectionSlug: 'treatments',
    initialData: initialTreatment,
    normalize: normalizeTreatment
  })
  const Icon = (Icons as any)[toIconName(treatment.icon)] || Icons.Sparkles
  return (
    <main>
      <PageHero prefix="" eyebrow={treatment.eyebrow} title={treatment.title} intro={treatment.intro} />
      <section className="section">
        <div className="container grid-2 treatment-layout">
          <Reveal className="prose-stack" stagger variant="section">
            <ProseBlock title={<T k="whatTitle" v={treatment.whatTitle} />}><R k="whatBody" v={treatment.whatBody} /></ProseBlock>
            <ListBlock title={<T k="forWhoTitle" v={treatment.forWhoTitle || 'Voor wie is het bedoeld?'} />} name="forWho" items={treatment.forWho} />
            <div>
              <h2><T k="sessionTitle" v={treatment.sessionTitle || 'Wat kun je verwachten tijdens een sessie?'} /></h2>
              <div className="steps">
                {treatment.sessionSteps.map((step, index) => (
                  <div key={index}>
                    <span>{index + 1}</span>
                    <div><strong><T k={`sessionSteps.${index}.title`} v={step.title} /></strong><p><T k={`sessionSteps.${index}.description`} v={step.description} /></p></div>
                  </div>
                ))}
              </div>
            </div>
            <ListBlock title={<T k="outcomesTitle" v={treatment.outcomesTitle || 'Mogelijke effecten'} />} name="outcomes" items={treatment.outcomes} grid />
          </Reveal>
          <aside className="sticky side-stack">
            <ImageFrame src={treatment.image} alt={treatment.title} ratio="4 / 3" tone={treatment.tone === 'cream' ? 'sand' : treatment.tone} />
            <PickImage k="mainImage" />
            <Card tone="sand" className="side-cta">
              <span><Icon size={24} /></span>
              <h3><T k="ctaTitle" v={treatment.ctaTitle} /></h3>
              <p><T k="ctaText" v={treatment.ctaText} /></p>
              <Button href="/contact" fullWidth><T k="texts.contactButton" v={(treatment as any).texts?.contactButton || 'Plan een afspraak'} /></Button>
              <Button href="/tarieven" variant="secondary" fullWidth><T k="texts.pricesButton" v={(treatment as any).texts?.pricesButton || 'Bekijk tarieven'} /></Button>
            </Card>
          </aside>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(treatment as any).layout} />}
    </main>
  )
}

function ProseBlock({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return <div><h2>{title}</h2><div className="prose-body">{children}</div></div>
}

function ListBlock({ title, name, items, grid = false }: { title: React.ReactNode; name: string; items: string[]; grid?: boolean }) {
  return (
    <div>
      <h2>{title}</h2>
      <div className={grid ? 'effect-grid' : 'list-checks'}>
        {items.map((item, index) => <div key={index}><Icons.CheckCircle2 size={20} /><T k={`${name}.${index}`} v={item} /></div>)}
      </div>
    </div>
  )
}

function toIconName(name: string) {
  return name.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
}
