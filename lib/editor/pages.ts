/** What each page's editor offers. Safe to use in the browser. */

export type Item = { name: string; label: string; type: 'text' | 'long' | 'image' | 'icon' }
export type Field = {
  /** Where it is stored. A dot means a field inside a group. */
  name: string
  label: string
  /** inline and inlineLong are typed on the page itself; the rest in the panel on the right. */
  type: 'inline' | 'inlineLong' | 'text' | 'long' | 'image' | 'rich' | 'labels' | 'list'
  /** The name the page component reads it by, when that differs. */
  shows?: string
  items?: Item[]
}
export type PageDef = {
  title: string
  path: string
  fields: Field[]
  /** False where the public page would show a concept right away. */
  concept?: boolean
}

const inline = (name: string, label: string): Field => ({ name, label, type: 'inline' })
const inlineLong = (name: string, label: string): Field => ({ name, label, type: 'inlineLong' })
const text = (name: string, label: string): Field => ({ name, label, type: 'text' })
const long = (name: string, label: string): Field => ({ name, label, type: 'long' })
const image = (name: string, label: string, shows?: string): Field => ({ name, label, type: 'image', shows })
const rich = (name: string, label: string): Field => ({ name, label, type: 'rich' })
const labels = (name: string, label: string): Field => ({ name, label, type: 'labels' })
const list = (name: string, label: string, items: Item[]): Field => ({ name, label, type: 'list', items })
const item = (name: string, label: string, type: Item['type'] = 'text'): Item => ({ name, label, type })

const hero: Field[] = [inline('hero.eyebrow', 'Bovenaan: label'), inline('hero.title', 'Bovenaan: titel'), inlineLong('hero.intro', 'Bovenaan: intro')]
const heroImage = image('hero.image', 'Bovenaan: afbeelding')
const buttons: Field[] = [
  text('cta.primaryLabel', 'Onderaan: eerste knop'),
  text('cta.primaryHref', 'Onderaan: link eerste knop'),
  text('cta.secondaryLabel', 'Onderaan: tweede knop'),
  text('cta.secondaryHref', 'Onderaan: link tweede knop')
]
const cta: Field[] = [inline('cta.title', 'Onderaan: titel'), inlineLong('cta.text', 'Onderaan: tekst'), ...buttons]
const titleAndText = [item('title', 'Titel'), item('description', 'Omschrijving', 'long')]

export const globalPages: Record<string, PageDef> = {
  homepage: {
    title: 'Homepage', path: '/',
    fields: [
      ...hero, heroImage,
      inline('heroChipText', 'Bovenaan: klein kaartje'),
      list('heroMetaItems', 'Bovenaan: informatieregels', [item('label', 'Tekst'), item('icon', 'Icoon', 'icon')]),
      inline('recognitionTitle', 'Herken je dit: titel'), inlineLong('recognitionIntro', 'Herken je dit: intro'), labels('recognitionItems', 'Herken je dit: punten'),
      inline('treatmentsEyebrow', 'Behandelingen: label'), inline('treatmentsTitle', 'Behandelingen: titel'), inlineLong('treatmentsIntro', 'Behandelingen: intro'),
      inline('aboutEyebrow', 'Over mij: label'), inline('aboutTitle', 'Over mij: titel'), inlineLong('aboutText', 'Over mij: tekst'), image('aboutImage', 'Over mij: afbeelding'),
      inlineLong('quote', 'Quote'),
      inline('workshopPreviewEyebrow', 'Workshops: label'), inline('workshopPreviewTitle', 'Workshops: titel'), inlineLong('workshopPreviewIntro', 'Workshops: intro'),
      ...cta
    ]
  },
  'about-page': {
    title: 'Over mij', path: '/over-mij',
    fields: [
      ...hero, heroImage,
      image('portrait', 'Portret'),
      list('stats', 'Cijfers', [item('value', 'Waarde'), item('label', 'Label')]),
      inline('introTitle', 'Introductie: titel'), rich('intro', 'Introductie: tekst'),
      inline('visionTitle', 'Visie: titel'), rich('vision', 'Visie: tekst'),
      inline('workingMethodTitle', 'Werkwijze: titel'), rich('workingMethod', 'Werkwijze: tekst'), list('methodSteps', 'Werkwijze: stappen', titleAndText),
      inline('forWhoTitle', 'Voor wie: titel'), labels('forWho', 'Voor wie: punten'),
      ...cta
    ]
  },
  'workshops-page': {
    title: 'Workshops', path: '/workshops',
    fields: [
      ...hero, heroImage,
      inline('groupHealingEyebrow', 'Groep: label'), inline('groupHealingTitle', 'Groep: titel'), inlineLong('groupHealingText', 'Groep: tekst'),
      list('groupHealingItems', 'Groep: punten', [item('icon', 'Icoon', 'icon'), ...titleAndText]),
      ...cta
    ]
  },
  'tarieven-page': {
    title: 'Tarieven', path: '/tarieven',
    fields: [...hero, heroImage, inline('faqEyebrow', 'Vragen: label'), inline('faqTitle', 'Vragen: titel'), inlineLong('faqIntro', 'Vragen: intro'), ...cta]
  },
  'location-page': {
    title: 'Locatie', path: '/locatie',
    fields: [
      ...hero, heroImage,
      inline('introTitle', 'Introductie: titel'), rich('intro', 'Introductie: tekst'),
      list('carouselItems', 'Fotocarrousel', [item('image', 'Afbeelding', 'image'), item('caption', 'Bijschrift')]),
      list('textBlocks', 'Tekstblokken', [item('title', 'Titel'), item('text', 'Tekst', 'long')]),
      ...cta
    ]
  },
  'gallery-page': { title: 'Fotogallerij', path: '/fotogallerij', fields: [...hero, heroImage] },
  'blog-page': { title: 'Blog', path: '/blog', fields: [...hero, heroImage, ...cta] },
  'contact-page': {
    title: 'Contact', path: '/contact',
    fields: [
      ...hero, heroImage,
      long('formIntro', 'Formulier: intro'), text('availabilityText', 'Formulier: beschikbaarheid'), long('contactReasonChoices', 'Formulier: keuzes (één per regel)'),
      list('contactCards', 'Contactkaartjes', [item('label', 'Label'), item('value', 'Waarde'), item('icon', 'Icoon', 'icon')]),
      image('image', 'Afbeelding'), inlineLong('quote', 'Quote')
    ]
  },
  'terms-page': { title: 'Algemene voorwaarden', path: '/algemene-voorwaarden', concept: false, fields: [...hero, rich('content', 'Tekst')] },
  'privacy-page': { title: 'Privacy', path: '/privacy', concept: false, fields: [...hero, rich('content', 'Tekst')] }
}

export const treatmentFields: Field[] = [
  inline('eyebrow', 'Label boven titel'), inline('title', 'Titel'), inlineLong('intro', 'Intro'),
  long('summary', 'Korte samenvatting (op de kaarten)'),
  image('mainImage', 'Hoofdafbeelding', 'image'),
  inline('whatTitle', 'Wat is het: titel'), rich('whatBody', 'Wat is het: tekst'),
  inline('forWhoTitle', 'Voor wie: titel'), labels('forWho', 'Voor wie: punten'),
  inline('sessionTitle', 'Sessie: titel'), list('sessionSteps', 'Sessie: stappen', titleAndText),
  inline('outcomesTitle', 'Effecten: titel'), labels('outcomes', 'Effecten: punten'),
  inline('ctaTitle', 'Kaartje: titel'), inlineLong('ctaText', 'Kaartje: tekst')
]

export const workshopFields: Field[] = [
  inline('title', 'Titel'), inlineLong('excerpt', 'Intro'),
  image('image', 'Afbeelding'),
  text('dateLabel', 'Datum label'), text('location', 'Locatie'), text('durationLabel', 'Duur'), text('spotsLabel', 'Plekken'), text('price', 'Prijs'),
  rich('content', 'Tekst')
]

export const blogFields: Field[] = [
  inline('title', 'Titel'), long('excerpt', 'Korte samenvatting (op de kaarten)'),
  inline('readTime', 'Leestijd'), image('image', 'Afbeelding'),
  rich('content', 'Tekst')
]

export type Target = { collection: 'treatments' | 'workshops' | 'blog-posts'; id: number } | { global: string }

/** "homepage", "treatment-3", "workshop-5" or "blog-2" to what is edited. */
export function target(page: string): Target | undefined {
  if (Object.hasOwn(globalPages, page)) return { global: page }
  const match = /^(treatment|workshop|blog)-(\d{1,9})$/.exec(page)
  const collections = { treatment: 'treatments', workshop: 'workshops', blog: 'blog-posts' } as const
  if (match) return { collection: collections[match[1] as keyof typeof collections], id: Number(match[2]) }
}

export const fieldsFor = (found: Target) => ('global' in found ? globalPages[found.global]!.fields : found.collection === 'treatments' ? treatmentFields : found.collection === 'workshops' ? workshopFields : blogFields)

export const icons = [
  { label: 'Klok', value: 'clock' }, { label: 'E-mail', value: 'mail' }, { label: 'Hart', value: 'heart' }, { label: 'Hart handen', value: 'heart-handshake' },
  { label: 'Locatie', value: 'map-pin' }, { label: 'Schild', value: 'shield' }, { label: 'Sterretjes', value: 'sparkles' }, { label: 'Telefoon', value: 'phone' }, { label: 'Gebruikers', value: 'users' }
]

export const key = (name: string) => name.replace('.', '__')
export const read = (data: any, name: string) => name.split('.').reduce((value, part) => value?.[part], data)
