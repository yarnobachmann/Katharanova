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

  const whatsapp = whatsappLink(page.contactCards.find((card: any) => card?.icon === 'phone')?.value)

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
            {whatsapp ? (
              <a className="btn btn-secondary btn-md" href={whatsapp} target="_blank" rel="noopener noreferrer">
                <Icons.MessageCircle size={18} /> <T k="texts.whatsapp" v={page.texts?.whatsapp || 'Stuur een WhatsApp'} />
              </a>
            ) : null}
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

// A Dutch mobile number from the phone card becomes a chat link; anything else gives no button.
function whatsappLink(phone?: string) {
  const digits = (phone || '').replace(/\D/g, '').replace(/^(00)?310?/, '31').replace(/^0/, '31')
  return /^316\d{8}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent('Hallo Renate, ik heb een vraag.')}` : ''
}

function toIconName(name?: string) {
  if (!name) return 'Mail'
  return name.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
}
