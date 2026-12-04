'use client'

import { BookOpen, CalendarHeart, CircleHelp, ExternalLink, FileText, HeartHandshake, Images, LogOut, Menu, Settings, Tag, Tags, Upload, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { api } from './api'

const groups = [
  { title: 'Website', items: [['', 'Pagina’s', FileText], ['behandelingen', 'Behandelingen', HeartHandshake], ['workshops', 'Workshops', CalendarHeart], ['blog', 'Blogartikelen', BookOpen]] },
  { title: 'Inhoud', items: [['fotos', 'Foto’s', Images], ['tarieven', 'Tarieven', Tag], ['vragen', 'Vragen', CircleHelp], ['categorieen', 'Blogcategorieën', Tags], ['afbeeldingen', 'Alle afbeeldingen', Upload]] },
  { title: 'Instellingen', items: [['/bewerken/menu', 'Menu en voettekst', Menu], ['instellingen', 'Instellingen', Settings], ['account', 'Account', UserRound]] }
] as const

export function Sidebar() {
  const path = usePathname()
  const logout = async () => {
    await api('users/logout', 'POST').catch(() => {})
    window.location.assign('/admin/login')
  }
  return (
    <aside className="kn-side">
      <div className="kn-side-brand"><img src="/assets/logo-phoenix-mark.png" alt="" />Kathara Nova</div>
      <nav>
        {groups.map((group) => (
          <div key={group.title}>
            <small>{group.title}</small>
            {group.items.map(([slug, label, Icon]) => {
              const href = slug.startsWith('/') ? slug : slug ? `/bewerken/beheer/${slug}` : '/bewerken'
              return <Link key={href} href={href} prefetch={false} className={path === href ? 'active' : ''}><Icon size={17} aria-hidden="true" />{label}</Link>
            })}
          </div>
        ))}
        <div>
          <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={17} aria-hidden="true" />Bekijk website</a>
          <button type="button" onClick={logout}><LogOut size={17} aria-hidden="true" />Uitloggen</button>
        </div>
      </nav>
    </aside>
  )
}
