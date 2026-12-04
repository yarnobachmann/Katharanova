import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { MenuEditor } from '@/components/editor/MenuEditor'
import { getNavigation, getSiteSettings } from '@/lib/cms'
import { getPayloadClient } from '@/lib/payload/client'

import '@/components/editor/editor.css'

export const dynamic = 'force-dynamic'

export default async function EditMenu() {
  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login?redirect=%2Fbewerken%2Fmenu')

  const [settings, navigation] = await Promise.all([getSiteSettings(), getNavigation()])
  return <MenuEditor settings={JSON.parse(JSON.stringify(settings))} navigation={JSON.parse(JSON.stringify(navigation))} />
}
