'use client'

import { ChevronDown } from 'lucide-react'
import { useContext, useState } from 'react'

import { C } from '@/components/editable/CardText'
import { EditContext } from '@/components/editable/Editable'

import type { FAQ } from '@/lib/types'

export function FAQAccordion({ items }: { items: FAQ[] }) {
  const [open, setOpen] = useState(-1)
  // In the editor every answer is open, so it can be typed in.
  const editing = useContext(EditContext)
  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const active = Boolean(editing) || open === index
        return (
          <div className={`faq-item ${active ? 'faq-item-open' : ''}`} key={index}>
            <button type="button" aria-expanded={active} onClick={() => setOpen(active ? -1 : index)}>
              <span><C of="faqs" id={(item as any).id} field="question" v={item.question} /></span>
              <ChevronDown size={18} />
            </button>
            <div className="faq-panel">
              <div className="faq-panel-inner"><p><C of="faqs" id={(item as any).id} field="answer" v={item.answer} /></p></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
