import { Instagram, Linkedin, Mail } from 'lucide-react'
import Link from 'next/link'

import { T } from '@/components/editable/Editable'
import { Logo } from '@/components/ui/Logo'
import { safeHref } from '@/lib/safeUrl'
import type { Navigation, SiteSettings } from '@/lib/types'

export function Footer({ settings, navigation }: { settings: SiteSettings; navigation: Navigation }) {
  const treatments = [...(navigation.treatmentItems || []), ...navigation.navItems.filter((item) => item.href === '/workshops')]
  const practice = withRequiredItems(
    navigation.navItems.filter((item) => ['/over-mij', '/fotogallerij', '/locatie', '/tarieven', '/contact', '/blog'].includes(item.href)),
    [
      { item: { label: 'Fotogallerij', href: '/fotogallerij' }, index: 1 },
      { item: { label: 'Locatie', href: '/locatie' }, index: 2 }
    ]
  )

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo mark={settings.logoMark} full={settings.logoFull} word={<T k="texts.logo" v={navigation.texts?.logo || 'Kathara Nova'} />} />
          <p><T k="settings.footerText" v={settings.footerText} /></p>
          <div className="footer-socials">
            {settings.instagram ? <Link href={safeHref(settings.instagram)} aria-label="Instagram"><Instagram size={18} /></Link> : null}
            {settings.linkedin ? <Link href={safeHref(settings.linkedin)} aria-label="LinkedIn"><Linkedin size={18} /></Link> : null}
            <Link href={`mailto:${settings.email}`} aria-label="E-mail"><Mail size={18} /></Link>
          </div>
        </div>
        <FooterCol title={<T k="texts.treatments" v={navigation.texts?.treatments || 'Behandelingen'} />} items={treatments} />
        <FooterCol title={<T k="texts.practice" v={navigation.texts?.practice || 'Praktijk'} />} items={practice} />
        <div className="footer-col">
          <span><T k="texts.contact" v={navigation.texts?.contact || 'Contact'} /></span>
          <Link href={`mailto:${settings.email}`}><T k="settings.email" v={settings.email} /></Link>
          <Link href={`tel:${settings.phone.replaceAll(' ', '')}`}><T k="settings.phone" v={settings.phone} /></Link>
          <p><T k="settings.location" v={settings.location} /></p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} <T k="settings.copyright" v={settings.copyright} /></span>
        <div className="footer-legal-links">
          {settings.kvkText ? <span><T k="settings.kvkText" v={settings.kvkText} /></span> : null}
          <Link href="/algemene-voorwaarden"><T k="texts.terms" v={navigation.texts?.terms || 'Algemene voorwaarden'} /></Link>
          <Link href="/privacy"><T k="texts.privacy" v={navigation.texts?.privacy || 'Privacy'} /></Link>
        </div>
      </div>
    </footer>
  )
}

function withRequiredItems(items: { label: string; href: string }[], requiredItems: { item: { label: string; href: string }; index: number }[]) {
  const nextItems = [...items]
  requiredItems.forEach(({ item, index }) => {
    if (nextItems.some((navItem) => navItem.href === item.href)) return
    nextItems.splice(index, 0, item)
  })
  return nextItems
}

function FooterCol({ title, items }: { title: React.ReactNode; items: { label: string; href: string; id?: number }[] }) {
  return (
    <div className="footer-col">
      <span>{title}</span>
      {items.map((item) => <Link key={item.href} href={safeHref(item.href)}><T k={typeof item.id === 'number' ? `cards.treatments.${item.id}.navLabel` : `nav.${item.href}`} v={item.label} /></Link>)}
    </div>
  )
}
