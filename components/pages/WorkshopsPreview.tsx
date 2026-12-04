'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import * as Icons from 'lucide-react'

import { T } from '@/components/editable/Editable'
import { Reveal } from '@/components/Reveal'
import { WorkshopCard } from '@/components/cards/WorkshopCard'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { CTASection } from '@/components/ui/CTASection'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { normalizeWorkshopList, normalizeWorkshopsPage } from '@/lib/live-preview'
import type { Workshop } from '@/lib/types'

export function WorkshopsPreview({ page: initialPage, workshops, slot }: { page: any; workshops: Workshop[]; slot?: React.ReactNode }) {
  const page = usePayloadLivePreview({
    globalSlug: 'workshops-page',
    initialData: initialPage,
    normalize: normalizeWorkshopsPage
  })
  const previewWorkshops = usePayloadLivePreview({
    collectionSlug: 'workshops',
    initialData: workshops,
    normalize: normalizeWorkshopList
  })

  return (
    <main>
      <PageHero {...page.hero} />
      <section className="section">
        <Reveal stagger variant="cards" className="container grid-2">
          {previewWorkshops.map((workshop) => <WorkshopCard key={workshop.slug} workshop={workshop} />)}
        </Reveal>
      </section>
      <section className="section recognition">
        <div className="container grid-2">
          <SectionHeading align="left" eyebrow={<T k="groupHealingEyebrow" v={page.groupHealingEyebrow || 'Waarom een groep?'} />} title={<T k="groupHealingTitle" v={page.groupHealingTitle} />} intro={<T k="groupHealingText" v={page.groupHealingText} />} divider />
          <Reveal stagger variant="section" className="check-list">
            {page.groupHealingItems.filter((item: any) => item?.title || item?.description).map((item: any, index: number) => {
              const Icon = (Icons as any)[toIconName(item.icon)] || Icons.Users
              return <div key={index}><Icon size={20} /><span><strong><T k={`groupHealingItems.${index}.title`} v={item.title} /></strong><br /><T k={`groupHealingItems.${index}.description`} v={item.description} /></span></div>
            })}
          </Reveal>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(page as any).layout} />}
      <CTASection {...page.cta} kicker={page.texts?.ctaKicker} />
    </main>
  )
}

function toIconName(name?: string) {
  if (!name) return 'Users'
  return name.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
}
