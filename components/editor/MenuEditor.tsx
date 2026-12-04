'use client'

import { useEffect, useMemo, useState } from 'react'

import { EditContext } from '@/components/editable/Editable'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import type { Navigation, SiteSettings } from '@/lib/types'

function apply(settings: SiteSettings, navigation: Navigation, changes: Record<string, string>) {
  let nextSettings: any = settings
  let nextNavigation: any = navigation
  for (const [key, value] of Object.entries(changes)) {
    const [first, ...rest] = key.split('.')
    const name = rest.join('.')
    if (first === 'settings') nextSettings = { ...nextSettings, [name]: value }
    else if (first === 'navigation') nextNavigation = { ...nextNavigation, [name]: value }
    else if (first === 'texts') nextNavigation = { ...nextNavigation, texts: { ...nextNavigation.texts, [name]: value } }
    else if (first === 'nav') {
      const known = nextNavigation.navItems.some((item: any) => item.href === name)
      const navItems = known ? nextNavigation.navItems.map((item: any) => (item.href === name ? { ...item, label: value } : item)) : [...nextNavigation.navItems, { label: value, href: name }]
      nextNavigation = { ...nextNavigation, navItems }
    } else if (first === 'cards') {
      const id = Number(rest[1])
      nextNavigation = { ...nextNavigation, treatmentItems: nextNavigation.treatmentItems.map((item: any) => (item.id === id ? { ...item, label: value } : item)) }
    }
  }
  return { settings: nextSettings as SiteSettings, navigation: nextNavigation as Navigation }
}

/** The menu and footer as visitors see them, with the words ready to type over. */
export function MenuEditor({ settings, navigation }: { settings: SiteSettings; navigation: Navigation }) {
  const [changes, setChanges] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('Klik op een woord om het te wijzigen')
  const [dirty, setDirty] = useState(false)
  const shown = apply(settings, navigation, changes)
  const editing = useMemo(() => ({
    locked: [],
    pickImage: () => {},
    remove: () => {},
    set: (path: string, value: string) => {
      setChanges((before) => ({ ...before, [path]: value }))
      setDirty(true)
      setStatus('Nog niet gepubliceerd')
    }
  }), [])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const publish = async () => {
    if (!window.confirm('Weet je zeker dat je wilt publiceren? Bezoekers zien de wijzigingen meteen.')) return
    setStatus('Opslaan…')
    try {
      const response = await fetch('/api/editor/menu', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changes }) })
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || 'Opslaan is niet gelukt.')
      setDirty(false)
      setStatus('Gepubliceerd')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Opslaan is niet gelukt.')
    }
  }

  return (
    <EditContext.Provider value={editing}>
      {/* Links would leave the editor, so they do nothing here. */}
      <div className="kn-menu" data-editing onClickCapture={(event) => { if ((event.target as HTMLElement).closest('a')) event.preventDefault() }}>
        <Header settings={shown.settings} navigation={shown.navigation} />
        <div className="kn-menu-note">
          <h1>Menu en voettekst</h1>
          <p>Klik bovenaan of onderaan op een woord en typ. Links, volgorde en logo-afbeelding wijzig je bij <a href="/admin/globals/navigation" onClick={() => window.location.assign('/admin/globals/navigation')}>Menu-instellingen</a>.</p>
        </div>
        <Footer settings={shown.settings} navigation={shown.navigation} />
      </div>
      <div className="kn-menu-bar">
        <a className="kn-editor-button" href="/bewerken">Dashboard</a>
        <span role="status">{status}</span>
        <button type="button" className="kn-editor-button kn-menu-publish" disabled={!dirty} onClick={publish}>Publiceren</button>
      </div>
    </EditContext.Provider>
  )
}
