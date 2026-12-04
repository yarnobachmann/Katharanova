'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import * as Icons from 'lucide-react'

import { PickImage, T } from '@/components/editable/Editable'
import { ContactForm } from '@/components/ContactForm'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { PageHero } from '@/components/ui/PageHero'
import { getContactReasons } from '@/lib/contact-reasons'
import { normalizeContactPage } from '@/lib/live-preview'

export function ContactPreview({ page: initialPage, slot }: { page: any; slot?: React.ReactNode }) {
  const page = usePayloadLivePreview({
    globalSlug: 'contact-page',
    initialData: initialPage,
    normalize: normalizeContactPage
  })

  return (
    <main>
      <PageHero {...page.hero} />
      <section className="section">
        <div className="container grid-2 contact-layout">
          <Card tone="cream" className="contact-form-card">
            <ContactForm intro={<T k="formIntro" v={page.formIntro} />} availabilityText={<T k="availabilityText" v={page.availabilityText || 'Je gegevens worden vertrouwelijk behandeld.'} />} contactReasons={getContactReasons(page.contactReasonChoices)} texts={page.texts} />
          </Card>
          <aside className="side-stack">
            <div className="contact-card-list">
              {page.contactCards.filter((card: any) => card?.label || card?.value).map((card: any, index: number) => {
                const Icon = (Icons as any)[toIconName(card.icon)] || Icons.Mail
                return <div key={index}><Icon /><span><small><T k={`contactCards.${index}.label`} v={card.label} /></small><strong><T k={`contactCards.${index}.value`} v={card.value} /></strong></span></div>
              })}
            </div>
            <ImageFrame src={page.image} alt="Zonnig bospad" ratio="16 / 10" tone="sage" />
            <PickImage k="image" />
            <Card tone="sage">
              <span style={{ color: 'var(--accent-hover)', fontSize: 22 }}>*</span>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h4)', fontStyle: 'italic', lineHeight: 1.4 }}>&ldquo;<T k="quote" v={page.quote} />&rdquo;</p>
            </Card>
          </aside>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(page as any).layout} />}
    </main>
  )
}

function toIconName(name?: string) {
  if (!name) return 'Mail'
  return name.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
}
