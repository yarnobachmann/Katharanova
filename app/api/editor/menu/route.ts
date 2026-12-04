import { NextResponse } from 'next/server'

import { isText, saveCards } from '@/lib/editor/saveCards'
import { serverUrl } from '@/lib/env'
import { navigation as defaults } from '@/lib/seed-data'
import { getPayloadClient } from '@/lib/payload/client'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })
const settingsFields = ['footerText', 'email', 'phone', 'location', 'copyright', 'kvkText']
const words = ['logo', 'treatments', 'practice', 'contact', 'terms', 'privacy']
/** Links the website always shows, with the link each one follows when it still has to be added. */
const addable: Record<string, string> = { '/fotogallerij': '/over-mij', '/locatie': '/fotogallerij' }

/** Saves the words in the menu and footer. Links and their order stay as they are. */
export async function PUT(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(serverUrl).origin) return fail('Verkeerde afzender.', 403)
  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return fail('Log opnieuw in.', 401)

  const raw = await request.text()
  if (raw.length > 100_000) return fail('Te groot.', 413)
  let body: any
  try { body = JSON.parse(raw) } catch { return fail('Niet leesbaar.', 400) }
  const changes = Object.entries(body?.changes || {}).filter((entry): entry is [string, string] => isText(entry[1]))
  const access = { user, overrideAccess: false }

  try {
    const current = await payload.findGlobal({ slug: 'navigation', depth: 0, ...access })
    const navItems = (current.navItems?.length ? current.navItems : defaults.navItems).map((item: any) => ({ ...item }))
    const navigation: Record<string, any> = {}
    const settings: Record<string, string> = {}
    const cards: Record<string, string> = {}

    for (const [key, value] of changes) {
      const [first, ...rest] = key.split('.')
      const name = rest.join('.')
      if (first === 'nav' && value) {
        const item = navItems.find((entry: any) => entry.href === name)
        if (item) item.label = value
        else if (Object.hasOwn(addable, name)) navItems.splice(navItems.findIndex((entry: any) => entry.href === addable[name]) + 1, 0, { label: value, href: name })
        else continue
        navigation.navItems = navItems
      } else if (key === 'navigation.ctaLabel' && value) navigation.ctaLabel = value
      else if (first === 'texts' && words.includes(name)) navigation.texts = { ...current.texts, ...navigation.texts, [name]: value }
      // An empty e-mail address would break the contact links.
      else if (first === 'settings' && settingsFields.includes(name) && (value || name !== 'email')) settings[name] = value
      else if (first === 'cards' && name.startsWith('treatments.') && value) cards[name] = value
    }

    if (Object.keys(navigation).length) await payload.updateGlobal({ slug: 'navigation', data: navigation, ...access })
    if (Object.keys(settings).length) await payload.updateGlobal({ slug: 'site-settings', data: settings, ...access })
    await saveCards(payload, cards, true, access)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Opslaan is niet gelukt.', 400)
  }
  return NextResponse.json({ ok: true })
}
