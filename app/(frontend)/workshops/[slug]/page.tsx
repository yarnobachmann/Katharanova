import { notFound } from 'next/navigation'

import { WorkshopDetailPreview } from '@/components/pages/WorkshopDetailPreview'
import { getWorkshop, getWorkshops } from '@/lib/cms'
import { followMove, movedWorkshops } from '@/lib/movedPages'
import { createMetadata, pageTitle } from '@/lib/seo'

export const dynamic = 'force-dynamic'

// Titles people search for; the SEO title in the admin wins.
const titles: Record<string, string> = {
  oceandrum: 'Workshop oceandrum maken in Schoonoord | Kathara Nova',
  rainstick: 'Workshop rainstick (regenstok) maken | Kathara Nova'
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const workshop = await getWorkshop(slug)
  if (!workshop) return {}

  return createMetadata({
    title: workshop.seo?.metaTitle || titles[workshop.slug.replace(/2$/, '')] || pageTitle(workshop.title),
    description: workshop.seo?.metaDescription || workshop.excerpt,
    image: workshop.image,
    path: `/workshops/${workshop.slug}`
  })
}

export default async function WorkshopDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const workshop = await getWorkshop(slug)
  if (!workshop) {
    followMove(movedWorkshops, slug, (await getWorkshops()).map((item) => item.slug), '/workshops')
    notFound()
  }

  return <WorkshopDetailPreview workshop={workshop} />
}
