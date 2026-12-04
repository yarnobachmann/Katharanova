import { T } from '@/components/editable/Editable'

import { Button } from './Button'

export function CTASection({ title, text, primaryLabel, primaryHref, secondaryLabel, secondaryHref, kicker }: { kicker?: string; title: string; text?: string; primaryLabel?: string; primaryHref?: string; secondaryLabel?: string; secondaryHref?: string }) {
  return (
    <section>
      <div className="container section">
        <div className="cta-band">
          <img src="/assets/logo-phoenix-mark.png" alt="" aria-hidden="true" className="cta-band-mark" />
          <div className="cta-band-copy">
            <span className="eyebrow"><T k="texts.ctaKicker" v={kicker || 'Volgende stap'} /></span>
            <h2><T k="cta.title" v={title} /></h2>
            {text ? <p><T k="cta.text" v={text} /></p> : null}
          </div>
          <div className="cta-actions">
            {primaryLabel && primaryHref ? <Button href={primaryHref} variant="primary" size="lg"><T k="cta.primaryLabel" v={primaryLabel} /></Button> : null}
            {secondaryLabel && secondaryHref ? <Button href={secondaryHref} variant="secondary" size="lg"><T k="cta.secondaryLabel" v={secondaryLabel} /></Button> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
