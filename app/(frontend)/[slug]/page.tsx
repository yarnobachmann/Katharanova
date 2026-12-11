import { notFound } from 'next/navigation'

import { TreatmentPageTemplate } from '@/components/pages/TreatmentPage'
import { getTreatment, getTreatments } from '@/lib/cms'
import { followMove, movedTreatments } from '@/lib/movedPages'
import { createMetadata, placedTitle } from '@/lib/seo'

export const dynamic = 'force-dynamic'

// Used when the page has no SEO description of its own in the admin.
const sjamanistic = 'Sjamanistische familieopstelling in Schoonoord (Drenthe): kijk naar patronen en lasten die in je familie worden doorgegeven, en naar je kracht.'
const descriptions: Record<string, string> = {
  'trance-healing': 'Trance-healing in Schoonoord (Drenthe): spirituele begeleiding die ruimte geeft om oude overtuigingen en patronen los te laten. Bij Kathara Nova.',
  systeemopstelling: 'Systeemopstelling of familieopstelling in Schoonoord (Drenthe): maak patronen in gezin, familie, relatie of werk zichtbaar. Bij Kathara Nova.',
  'belemmerende-overtuigingen': 'Loop je vast in dezelfde gedachten? Onderzoek en doorbreek belemmerende overtuigingen bij Kathara Nova in Schoonoord, Drenthe.',
  'sjamanistische-systeemopstelling': sjamanistic,
  'sjamanistische-systeemopstelling-1': sjamanistic
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const treatment = await getTreatment(slug)
  if (!treatment) return {}

  return createMetadata({
    title: treatment.seo?.metaTitle || placedTitle(treatment.title),
    description: treatment.seo?.metaDescription || descriptions[treatment.slug] || treatment.summary,
    image: treatment.image,
    path: `/${treatment.slug}`
  })
}

export default async function TreatmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const treatments = await getTreatments()
  const treatment = treatments.find((item) => item.slug === slug)
  if (!treatment) {
    followMove(movedTreatments, slug, treatments.map((item) => item.slug), '')
    notFound()
  }

  return <TreatmentPageTemplate treatment={treatment} />
}
