import { ArrowRight } from 'lucide-react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { Photos } from '@/components/manage/Photos'
import { globalPages } from '@/lib/editor/pages'
import { getPayloadClient } from '@/lib/payload/client'

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login?redirect=%2Fbewerken')

  const pages = await Promise.all(Object.entries(globalPages).map(async ([slug, page]) => {
    const doc = await payload.findGlobal({ slug, user, overrideAccess: false, draft: true, depth: 0 })
    return { href: `/bewerken/${slug}`, title: page.title, note: page.path, draft: doc._status === 'draft' }
  }))

  return (
    <>
      <span className="eyebrow">Dashboard</span>
      <h1>Welkom terug</h1>
      <p className="kn-muted">Kies een pagina om te bewerken. Je ziet meteen hoe het wordt.</p>
      <section className="kn-dash-section">
        <div className="kn-dash-heading"><h2>Pagina’s</h2></div>
        <div className="kn-dash-grid">
          {pages.map((card) => (
            <a key={card.href} href={card.href} className="kn-dash-card">
              <strong>{card.title}</strong>
              <small>{card.note}</small>
              {card.draft ? <span className="kn-dash-draft">Concept</span> : null}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <Photos limit={16} />
    </>
  )
}
