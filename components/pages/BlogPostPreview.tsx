'use client'

import { ArrowLeft } from 'lucide-react'

import { PageBlocks } from '@/components/blocks/PageBlocks'
import { PickImage, R, T } from '@/components/editable/Editable'
import Link from 'next/link'

import { BlogCard, Meta } from '@/components/cards/BlogCard'
import { usePayloadLivePreview } from '@/components/live-preview/usePayloadLivePreview'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ImageFrame } from '@/components/ui/ImageFrame'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { normalizeBlogPost } from '@/lib/live-preview'
import type { BlogPost } from '@/lib/types'

export function BlogPostPreview({ post: initialPost, related, slot }: { post: BlogPost; related: BlogPost[]; slot?: React.ReactNode }) {
  const post = usePayloadLivePreview({
    collectionSlug: 'blog-posts',
    initialData: initialPost,
    normalize: normalizeBlogPost
  })

  return (
    <main>
      <section className="page-hero">
        <img src="/assets/logo-phoenix-mark.png" alt="" aria-hidden="true" className="page-hero-mark" />
        <div className="container-text">
          <Link href="/blog" className="back-link"><ArrowLeft size={16} /> <T k="texts.backLink" v={(post as any).texts?.backLink || 'Terug naar blog'} /></Link>
          <div className="article-hero-meta"><Badge tone="gold">{post.category}</Badge><Meta post={post} readTime={<T k="readTime" v={post.readTime} />} /></div>
          <h1><T k="title" v={post.title} /></h1>
        </div>
      </section>
      <div className="container article-image-wrap"><ImageFrame src={post.image} alt={post.title} ratio="21 / 9" tone={post.tone === 'cream' ? 'sand' : post.tone} /><PickImage k="image" /></div>
      <section className="article-section">
        <div className="container article-layout">
          <article className="article-body article-content">
            <R k="content" v={post.content} />
          </article>
          <aside className="article-aside">
            <Card tone="sand" className="side-cta article-cta">
              <h3><T k="texts.asideTitle" v={(post as any).texts?.asideTitle || 'Kathara Nova'} /></h3>
              <p><T k="texts.asideText" v={(post as any).texts?.asideText || 'Herken je iets in deze woorden? Je hoeft nog niet precies te weten wat je nodig hebt. Stel vrijblijvend je vraag - ik denk graag met je mee.'} /></p>
              <Button href="/contact"><T k="texts.asideButton" v={(post as any).texts?.asideButton || 'Plan een afspraak'} /></Button>
            </Card>
          </aside>
        </div>
      </section>
      {slot ?? <PageBlocks blocks={(post as any).layout} />}
      <section className="section recognition">
        <div className="container">
          <SectionHeading align="left" eyebrow={<T k="texts.relatedEyebrow" v={(post as any).texts?.relatedEyebrow || 'Lees ook'} />} title={<T k="texts.relatedTitle" v={(post as any).texts?.relatedTitle || 'Andere woorden voor onderweg'} />} divider />
          <div className="grid-3 cards-space">
            {related.map((item) => <BlogCard key={item.slug} post={item} />)}
          </div>
        </div>
      </section>
    </main>
  )
}
