'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import { CheckCircle2 } from 'lucide-react'

import { PickImage, R, T } from '@/components/editable/Editable'
import { Reveal } from '@/components/Reveal'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { PageHero } from '@/components/ui/PageHero'
import { normalizeAboutPage } from '@/lib/live-preview'

export function AboutPreview({ page: initialPage, slot }: { page: any; slot?: React.ReactNode }) {
  const page = usePayloadLivePreview({
    globalSlug: 'about-page',
    initialData: initialPage,
    normalize: normalizeAboutPage
  })
  const stats = Array.isArray(page.stats) ? page.stats.filter((stat: any) => stat?.label || stat?.value) : []
  const methodSteps = Array.isArray(page.methodSteps) ? page.methodSteps.filter((step: any) => step?.title || step?.description) : []
  const forWho = Array.isArray(page.forWho) ? page.forWho.filter(Boolean) : []

  return (
    <main>
      <PageHero {...page.hero} />
      <section className="section">
        <div className="container grid-2 about-main">
          <aside className="sticky about-portrait">
            <ImageFrame src={page.portrait} alt="Portret Kathara Nova" ratio="3 / 4" tone="clay" />
            <PickImage k="portrait" />
            <div className="stats">
              {stats.map((stat: any, index: number) => <Card key={index} tone="sand" className="stat-card"><strong><T k={`stats.${index}.value`} v={stat.value} /></strong><small><T k={`stats.${index}.label`} v={stat.label} /></small></Card>)}
            </div>
          </aside>
          <Reveal className="prose-stack" stagger variant="section">
            <section><h2><T k="introTitle" v={page.introTitle || 'Introductie'} /></h2><R k="intro" v={page.intro} /></section>
            <section><h2><T k="visionTitle" v={page.visionTitle || 'Mijn visie'} /></h2><R k="vision" v={page.vision} /></section>
            <section>
              <h2><T k="workingMethodTitle" v={page.workingMethodTitle || 'Werkwijze'} /></h2>
              <R k="workingMethod" v={page.workingMethod} />
              <div className="method-list">
                {methodSteps.map((step: any, index: number) => <div key={index}><span>{index + 1}</span><p><strong><T k={`methodSteps.${index}.title`} v={step.title} /></strong><br /><T k={`methodSteps.${index}.description`} v={step.description} /></p></div>)}
              </div>
            </section>
            <section>
              <h2><T k="forWhoTitle" v={page.forWhoTitle || 'Voor wie mijn begeleiding bedoeld is'} /></h2>
              <div className="list-checks">
                {forWho.map((item: string, index: number) => <div key={index}><CheckCircle2 size={20} /><T k={`forWho.${index}`} v={item} /></div>)}
              </div>
            </section>
            <Card tone="sage">
              <h3><T k="cta.title" v={page.cta.title} /></h3>
              <p><T k="cta.text" v={page.cta.text} /></p>
              <Button href={page.cta.primaryHref}><T k="cta.primaryLabel" v={page.cta.primaryLabel} /></Button>
            </Card>
          </Reveal>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(page as any).layout} />}
    </main>
  )
}
