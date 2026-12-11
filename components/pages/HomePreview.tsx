'use client'

import { bold } from '@/lib/bold'
import { ArrowRight, CalendarHeart, Check, Clock, Heart, MapPin, Sparkles, Tag, Users } from 'lucide-react'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import { PickImage, T } from '@/components/editable/Editable'
import { Reveal } from '@/components/Reveal'
import { TreatmentCard } from '@/components/cards/TreatmentCard'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Button } from '@/components/ui/Button'
import { CTASection } from '@/components/ui/CTASection'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { shortWorkshopDateLabel } from '@/lib/format'
import { normalizeHomepage } from '@/lib/live-preview'
import type { Treatment, Workshop } from '@/lib/types'

export function HomePreview({ page: initialPage, treatments, workshops }: { page: any; treatments: Treatment[]; workshops: Workshop[] }) {
  const page = usePayloadLivePreview({
    globalSlug: 'homepage',
    initialData: initialPage,
    normalize: normalizeHomepage
  })
  return <HomeView page={page} treatments={treatments} workshops={workshops} />
}

/** The homepage itself. The editor draws it too, with its own blocks in `slot`. */
export function HomeView({ page, treatments, workshops, slot }: { page: any; treatments: Treatment[]; workshops: Workshop[]; slot?: React.ReactNode }) {
  const metaItems = page.heroMetaItems?.length
    ? [...page.heroMetaItems].sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
    : [{ icon: 'map-pin', label: 'Online & op locatie' }, { icon: 'clock', label: 'Sessies 60-90 min' }]

  return (
    <main>
      <section className="home-hero">
        <div className="container hero-grid">
          <Reveal className="hero-copy" stagger variant="hero">
            <span className="eyebrow"><T k="hero.eyebrow" v={page.hero.eyebrow} /></span>
            <h1><T k="hero.title" v={page.hero.title} /></h1>
            <p className="lead"><T k="hero.intro" v={page.hero.intro} /></p>
            <div className="hero-actions">
              <Button href="/contact" size="lg"><T k="texts.heroPrimary" v={page.texts?.heroPrimary || 'Plan een afspraak'} /></Button>
              <Button href={treatments[0] ? `/${treatments[0].slug}` : '/contact'} variant="secondary" size="lg"><T k="texts.heroSecondary" v={page.texts?.heroSecondary || 'Ontdek de behandelingen'} /></Button>
            </div>
            <div className="hero-meta">
              {metaItems.map((item: any, index: number) => {
                const Icon = metaIcon(item.icon)
                return <span key={index}><Icon size={17} /> <T k={`heroMetaItems.${index}.label`} v={item.label} /></span>
              })}
            </div>
          </Reveal>
          <Reveal className="hero-media" variant="image" delay={0.12}>
            <ImageFrame src={page.hero.image} alt="Warm licht door bladeren" ratio="4 / 5" organic priority />
            <PickImage k="hero.image" />
            <div className="hero-chip">
              <img src="/assets/logo-phoenix-mark.png" alt="" />
              <span><T k="heroChipText" v={page.heroChipText || 'Ruimte om te helen en te groeien'} /></span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="recognition section-tight">
        <div className="container grid-2">
          <SectionHeading align="left" eyebrow={<T k="texts.recognitionKicker" v={page.texts?.recognitionKicker || 'Herken je dit?'} />} title={<T k="recognitionTitle" v={page.recognitionTitle} />} intro={<T k="recognitionIntro" v={page.recognitionIntro} />} divider />
          <Reveal stagger variant="section" className="check-list">
            {page.recognitionItems.map((item: string, index: number) => <div key={index}><Check size={17} /><T k={`recognitionItems.${index}`} v={item} /></div>)}
          </Reveal>
        </div>
      </section>

      <section className="section section-with-soft-separator">
        <div className="container">
          <SectionHeading
            eyebrow={<T k="treatmentsEyebrow" v={page.treatmentsEyebrow || 'Behandelingen'} />}
            title={<T k="treatmentsTitle" v={page.treatmentsTitle || 'Werk dat je weer in beweging brengt'} />}
            intro={<T k="treatmentsIntro" v={page.treatmentsIntro} />}
            divider
          />
          <Reveal stagger variant="cards" className="home-treatment-grid cards-space">
            {treatments.map((treatment) => <TreatmentCard key={treatment.slug} treatment={treatment} />)}
          </Reveal>
        </div>
      </section>

      <section className="section section-after-soft-separator">
        <div className="container grid-2 about-preview">
          <Reveal variant="image"><ImageFrame src={page.aboutImage} alt="Zacht landschap bij ochtendlicht" ratio="1 / 1" tone="clay" organic /><PickImage k="aboutImage" /></Reveal>
          <Reveal variant="section">
            <SectionHeading align="left" eyebrow={<T k="aboutEyebrow" v={page.aboutEyebrow || 'Over Kathara Nova'} />} title={<T k="aboutTitle" v={page.aboutTitle} />} intro={<T k="aboutText" v={page.aboutText} />} divider />
            <Button href="/over-mij" variant="secondary" iconRight={<ArrowRight size={18} />}><T k="texts.aboutButton" v={page.texts?.aboutButton || 'Lees meer over mij'} /></Button>
          </Reveal>
        </div>
      </section>

      <section className="quote-band">
        <img src="/assets/logo-phoenix-mark.png" alt="" aria-hidden="true" />
        <div className="container-text">
          <span>*</span>
          <p>&ldquo;<T k="quote" v={page.quote} />&rdquo;</p>
          <div className="quote-divider" />
        </div>
      </section>

      <section className="workshop-preview section section-after-dark">
        <div className="container">
          <div className="section-split">
            <SectionHeading align="left" eyebrow={<T k="workshopPreviewEyebrow" v={page.workshopPreviewEyebrow || 'Workshops'} />} title={<T k="workshopPreviewTitle" v={page.workshopPreviewTitle} />} intro={<T k="workshopPreviewIntro" v={page.workshopPreviewIntro} />} />
            <Button href="/workshops" variant="ghost" iconRight={<ArrowRight size={16} />}><T k="texts.workshopsButton" v={page.texts?.workshopsButton || 'Alle workshops'} /></Button>
          </div>
          <Reveal stagger variant="cards" className="home-workshop-grid">
            {[...workshops].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 2).map((workshop) => (
              <Card key={workshop.slug} as="article" tone={workshop.tone} interactive className="mini-workshop">
                <div className="mini-workshop-top">
                  <strong>{bold(shortWorkshopDateLabel(workshop.date, workshop.dateLabel || 'Op aanvraag'))}</strong>
                  <CalendarHeart size={22} />
                </div>
                <h3>{bold(workshop.title)}</h3>
                <p>{bold(workshop.excerpt)}</p>
                <div className="mini-workshop-meta">
                  <span><MapPin size={15} />{bold(workshop.location)}</span>
                  <span><Clock size={15} />{bold(workshop.durationLabel)}</span>
                  <span><Users size={15} />{bold(workshop.spotsLabel)}</span>
                  <span><Tag size={15} />{bold(workshop.price)}</span>
                </div>
                <Button href="/contact" variant="secondary" size="sm" iconRight={<ArrowRight size={15} />}>Aanmelden</Button>
              </Card>
            ))}
          </Reveal>
        </div>
      </section>

      {slot ?? <PageBlocks blocks={page.layout} />}

      <CTASection {...page.cta} kicker={page.texts?.ctaKicker} />
    </main>
  )
}

function metaIcon(icon: string) {
  if (icon === 'clock') return Clock
  if (icon === 'heart') return Heart
  if (icon === 'sparkles') return Sparkles
  return MapPin
}

