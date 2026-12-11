import { plain } from './bold'
import type { Metadata } from 'next'

import { serverUrl } from './env'
import { ogImagePath } from './og/url'
import type { MediaSource, SiteSettings } from './types'

type MetadataInput = {
  description?: string
  image?: MediaSource
  path?: string
  title?: string
}

const siteName = 'Kathara Nova'
const defaultDescription = 'Holistische therapie, trance-healing, opstellingen en bewustwording in Schoonoord, Drenthe.'
const defaultTitle = 'Holistische therapie in Schoonoord | Kathara Nova'

// Text from the admin can hold line breaks and double spaces.
const tidy = (value: string) => plain(value).replace(/\s+/g, ' ').trim()

// Search results show about 160 characters: end on a full sentence when possible.
const shorten = (text: string, max = 160) => {
  if (text.length <= max) return text
  const start = text.slice(0, max + 1)
  const sentence = start.lastIndexOf('. ')
  if (sentence >= 70) return start.slice(0, sentence + 1)
  return `${start.slice(0, start.lastIndexOf(' ', max - 1))}…`
}

const absoluteUrl = (path = '/') => {
  if (path.startsWith('http')) return path
  return `${serverUrl}${path.startsWith('/') ? path : `/${path}`}`
}

const mediaSourceUrl = (image: MediaSource) =>
  typeof image === 'string' ? image : image.src || image.url || '/assets/logo-phoenix-mark.png'

export function createMetadata({
  description = defaultDescription,
  image = '/assets/logo-phoenix-mark.png',
  path = '/',
  title = defaultTitle
}: MetadataInput = {}): Metadata {
  title = tidy(title).replace(/[\s.]+\|/, ' |')
  description = shorten(tidy(description))
  const canonical = absoluteUrl(path)
  const cardTitle = title.split(' | ')[0]
  const card = { url: absoluteUrl(ogImagePath(cardTitle, mediaSourceUrl(image))), width: 1200, height: 630, alt: cardTitle, type: 'image/jpeg' }

  return {
    metadataBase: new URL(serverUrl),
    title,
    description,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
        { url: '/icon-512.png', type: 'image/png', sizes: '512x512' }
      ],
      apple: [
        { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }
      ]
    },
    alternates: {
      canonical
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName,
      locale: 'nl_NL',
      type: 'website',
      images: [card]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [card]
    }
  }
}

export function pageTitle(title: string) {
  const clean = tidy(title).replace(/\.$/, '')
  return clean.includes(siteName) ? clean : `${clean} | ${siteName}`
}

/** Page title with the place people search for, kept short enough for a search result. */
export function placedTitle(title: string) {
  const full = pageTitle(`${tidy(title)} in Schoonoord, Drenthe`)
  return full.length <= 60 ? full : pageTitle(`${tidy(title)} in Drenthe`)
}

export function createBusinessSchema(settings: SiteSettings) {
  const sameAs = [settings.instagram, settings.linkedin].filter((url): url is string => Boolean(url))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'HealthAndBeautyBusiness',
        '@id': `${serverUrl}/#business`,
        name: settings.siteName || siteName,
        url: `${serverUrl}/`,
        image: absoluteUrl(settings.logoMark || '/assets/logo-phoenix-mark.png'),
        logo: absoluteUrl(settings.logoFull || settings.logoMark || '/assets/logo-phoenix-full.png'),
        description: settings.siteDescription || defaultDescription,
        email: settings.email,
        telephone: settings.phone,
        priceRange: '$$',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Schoonoord',
          addressRegion: 'Drenthe',
          addressCountry: 'NL'
        },
        areaServed: ['Schoonoord', 'Drenthe', 'Coevorden', 'Emmen'],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '18:00'
          }
        ],
        sameAs
      },
      {
        '@type': 'WebSite',
        '@id': `${serverUrl}/#website`,
        name: settings.siteName || siteName,
        url: `${serverUrl}/`,
        publisher: { '@id': `${serverUrl}/#business` },
        inLanguage: 'nl-NL'
      }
    ]
  }
}

export function createHomePageSchema(treatments: { slug: string; title: string }[] = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${serverUrl}/#home`,
    url: `${serverUrl}/`,
    name: 'Holistische therapie in Schoonoord | Kathara Nova',
    description: defaultDescription,
    inLanguage: 'nl-NL',
    isPartOf: { '@id': `${serverUrl}/#website` },
    about: { '@id': `${serverUrl}/#business` },
    mainEntity: {
      '@type': 'ItemList',
      name: 'Begeleiding bij Kathara Nova',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          url: `${serverUrl}/`,
          name: 'Holistische therapie in Schoonoord'
        },
        ...treatments.map((treatment, index) => ({
          '@type': 'ListItem',
          position: index + 2,
          url: `${serverUrl}/${treatment.slug}`,
          name: tidy(treatment.title)
        }))
      ]
    }
  }
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value, (_, entry) => (typeof entry === 'string' ? plain(entry) : entry)).replace(/</g, '\\u003c')
}
