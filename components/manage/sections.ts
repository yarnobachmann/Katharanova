export type Input = {
  name: string
  label: string
  type?: 'long' | 'number' | 'date' | 'check' | 'select' | 'image' | 'categories' | 'rows'
  options?: { label: string; value: string }[]
  /** The parts of one row. */
  rows?: Input[]
}

export type Section = {
  title: string
  intro: string
  collection: string
  sort: string
  fields: Input[]
  add: string
  /** What a new one starts with. */
  blank: (title: string, count: number) => Record<string, unknown>
  titleField?: string
  /** Items with a page of their own: the start of their editor's address. */
  editor?: string
}

const text = (value: string) => ({ root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: [{ type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: value, version: 1 }] }] } })
const slug = (title: string) => `${title.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nieuw'}-${Date.now().toString(36).slice(-4)}`
const options = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }))

const colours: [string, string][] = [['cream', 'Crème'], ['sage', 'Salie'], ['clay', 'Klei'], ['sand', 'Zand']]
const tone: Input = { name: 'tone', label: 'Kleur van het kaartje', type: 'select', options: options(colours) }
const order: Input = { name: 'order', label: 'Volgorde (laagste eerst)', type: 'number' }
const seo: Input[] = [{ name: 'seo.metaTitle', label: 'Titel in Google' }, { name: 'seo.metaDescription', label: 'Omschrijving in Google', type: 'long' }]

export const sections: Record<string, Section> = {
  behandelingen: {
    title: 'Behandelingen', intro: 'Elke behandeling heeft een eigen pagina.', collection: 'treatments', sort: 'order', add: 'Nieuwe behandeling', editor: 'treatment',
    fields: [{ name: 'navLabel', label: 'Naam in het menu' }, tone, { name: 'icon', label: 'Icoon', type: 'select', options: options([['sparkles', 'Sterretjes'], ['git-fork', 'Opstelling'], ['heart-handshake', 'Hart handen'], ['heart', 'Hart'], ['shield', 'Schild']]) }, order, ...seo],
    blank: (title, count) => ({ title, slug: slug(title), navLabel: title, summary: 'Korte samenvatting', intro: 'Introductie', tone: 'cream', order: count + 1, whatTitle: 'Wat is het?', whatBody: text('Typ hier je tekst.'), texts: { isNew: 'ja' } })
  },
  workshops: {
    title: 'Workshops', intro: 'Datum, tijd en zichtbaarheid stel je hier in; de teksten op de pagina zelf.', collection: 'workshops', sort: 'date', add: 'Nieuwe workshop', editor: 'workshop',
    fields: [{ name: 'date', label: 'Datum (leeg = op aanvraag)', type: 'date' }, { name: 'startTime', label: 'Begintijd' }, { name: 'endTime', label: 'Eindtijd' }, { name: 'active', label: 'Zichtbaar op de website', type: 'check' }, { name: 'featured', label: 'Uitgelicht', type: 'check' }, { ...tone, options: options([...colours, ['dark', 'Donker']]) }, ...seo],
    blank: (title) => ({ title, slug: slug(title), location: 'Op afspraak', durationLabel: 'Een dagdeel', spotsLabel: 'Op aanvraag', price: 'Op aanvraag', excerpt: 'Korte introductie', content: text('Typ hier je tekst.'), active: true, texts: { isNew: 'ja' } })
  },
  blog: {
    title: 'Blogartikelen', intro: 'Categorie en datum stel je hier in; het artikel schrijf je op de pagina zelf.', collection: 'blog-posts', sort: '-publishedAt', add: 'Nieuw artikel', editor: 'blog',
    fields: [{ name: 'categories', label: 'Categorieën', type: 'categories' }, { name: 'publishedAt', label: 'Publicatiedatum', type: 'date' }, { name: 'featured', label: 'Uitgelicht', type: 'check' }, tone, ...seo],
    blank: (title) => ({ title, slug: slug(title), excerpt: 'Korte samenvatting', publishedAt: new Date().toISOString(), readTime: '3 min', content: text('Typ hier je tekst.'), texts: { isNew: 'ja' } })
  },
  tarieven: {
    title: 'Tarieven', intro: 'De prijskaartjes op de tarievenpagina. Wijzigingen staan meteen online.', collection: 'pricing-items', sort: 'order', add: 'Nieuw tarief',
    fields: [{ name: 'title', label: 'Titel' }, { name: 'price', label: 'Prijs' }, { name: 'description', label: 'Omschrijving', type: 'long' }, { name: 'features', label: 'Punten', type: 'rows', rows: [{ name: 'label', label: 'Punt' }] }, { name: 'ctaLabel', label: 'Knoptekst' }, { name: 'ctaHref', label: 'Link van de knop' }, { name: 'featured', label: 'Meest gekozen', type: 'check' }, tone, order],
    blank: (title, count) => ({ title, price: '€0', description: 'Omschrijving', ctaLabel: 'Plan een afspraak', ctaHref: '/contact', order: count + 1 })
  },
  vragen: {
    title: 'Veelgestelde vragen', intro: 'Wijzigingen staan meteen online.', collection: 'faqs', sort: 'order', add: 'Nieuwe vraag', titleField: 'question',
    fields: [{ name: 'question', label: 'Vraag' }, { name: 'answer', label: 'Antwoord', type: 'long' }, order],
    blank: (question, count) => ({ question, answer: 'Antwoord', pageContext: 'tarieven', order: count + 1 })
  },
  categorieen: {
    title: 'Blogcategorieën', intro: 'De knoppen waarmee bezoekers je artikelen filteren.', collection: 'blog-categories', sort: 'order', add: 'Nieuwe categorie',
    fields: [{ name: 'title', label: 'Naam' }, order],
    blank: (title, count) => ({ title, slug: slug(title), order: count + 1 })
  }
}

export const settingsForms: { title: string; intro: string; global: string; fields: Input[] }[] = [
  {
    title: 'Praktijk en website', intro: 'Gegevens die op de hele website terugkomen.', global: 'site-settings',
    fields: [
      { name: 'siteName', label: 'Naam van de website' }, { name: 'siteTitle', label: 'Titel in Google' }, { name: 'siteDescription', label: 'Omschrijving in Google', type: 'long' },
      { name: 'logoMark', label: 'Logo-icoon', type: 'image' }, { name: 'logoFull', label: 'Volledig logo', type: 'image' },
      { name: 'email', label: 'E-mailadres' }, { name: 'phone', label: 'Telefoon' }, { name: 'location', label: 'Locatie' }, { name: 'instagram', label: 'Instagram-link' }, { name: 'linkedin', label: 'LinkedIn-link' },
      { name: 'footerText', label: 'Tekst onderaan', type: 'long' }, { name: 'copyright', label: 'Copyright' }, { name: 'kvkText', label: 'KvK' }
    ]
  },
  {
    title: 'Menu-links', intro: 'Behandelingen komen vanzelf in het menu.', global: 'navigation',
    fields: [{ name: 'navItems', label: 'Links', type: 'rows', rows: [{ name: 'label', label: 'Naam' }, { name: 'href', label: 'Link' }] }, { name: 'ctaLabel', label: 'Knop rechtsboven' }, { name: 'ctaHref', label: 'Link van die knop' }]
  }
]
