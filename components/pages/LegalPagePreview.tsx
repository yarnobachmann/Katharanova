'use client'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import { R } from '@/components/editable/Editable'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { PageHero } from '@/components/ui/PageHero'
import { normalizeLegalPage } from '@/lib/live-preview'
import type { LegalPage } from '@/lib/types'

export function LegalPagePreview({ page: initialPage, globalSlug, slot }: { page: LegalPage; globalSlug: 'terms-page' | 'privacy-page'; slot?: React.ReactNode }) {
  const page = usePayloadLivePreview({
    globalSlug,
    initialData: initialPage,
    normalize: normalizeLegalPage,
    previewFetchPath: `/preview-data/legal/${globalSlug}`
  })

  return (
    <main>
      <PageHero {...page.hero} />
      <section className="article-section legal-page">
        <div className="container-text article-body article-content">
          <R k="content" v={page.content} />
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(page as any).layout} />}
    </main>
  )
}
