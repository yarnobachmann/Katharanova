import { Check } from 'lucide-react'

import { C } from '@/components/editable/CardText'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { PricingItem } from '@/lib/types'

export function PricingCard({ item }: { item: PricingItem }) {
  return (
    <Card tone={item.tone} className={`pricing-card ${item.featured ? 'pricing-featured' : ''}`}>
      {item.featured ? <span className="pricing-badge"><Badge tone="solid">Meest gekozen</Badge></span> : null}
      <div>
        <h3><C of="pricing-items" id={(item as any).id} field="title" v={item.title} /></h3>
        <div className="price"><span><C of="pricing-items" id={(item as any).id} field="price" v={item.price} /></span></div>
      </div>
      <p><C of="pricing-items" id={(item as any).id} field="description" v={item.description} /></p>
      <ul>
        {item.features.map((feature: any, index: number) => <li key={index}><Check size={18} /><C of="pricing-items" id={(item as any).id} field={`features.${index}`} v={typeof feature === 'string' ? feature : feature.label} /></li>)}
      </ul>
      <Button href={item.ctaHref} variant={item.featured ? 'primary' : 'secondary'} fullWidth><C of="pricing-items" id={(item as any).id} field="ctaLabel" v={item.ctaLabel} /></Button>
    </Card>
  )
}
