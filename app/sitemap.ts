import type { MetadataRoute } from 'next'

import { getBlogPosts, getTreatments, getWorkshops } from '@/lib/cms'
import { serverUrl } from '@/lib/env'

export const dynamic = 'force-dynamic'

const staticRoutes = [
  '/',
  '/over-mij',
  '/locatie',
  '/fotogallerij',
  '/workshops',
  '/blog',
  '/tarieven',
  '/contact',
  '/algemene-voorwaarden',
  '/privacy'
]

// A date only where we know when the text really changed.
const entry = (path: string, changed?: string) => ({
  url: `${serverUrl}${path}`,
  ...(changed ? { lastModified: new Date(changed) } : {})
})

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [treatments, workshops, posts] = await Promise.all([getTreatments(), getWorkshops(), getBlogPosts()])

  return [
    ...staticRoutes.map((route) => entry(route)),
    ...treatments.map((item: any) => entry(`/${item.slug}`, item.updatedAt)),
    ...workshops.map((item: any) => entry(`/workshops/${item.slug}`, item.updatedAt)),
    ...posts.map((item: any) => entry(`/blog/${item.slug}`, item.updatedAt))
  ]
}
