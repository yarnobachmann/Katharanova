import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'

import { Manage } from '@/components/manage/Manage'
import { Photos } from '@/components/manage/Photos'
import { sections } from '@/components/manage/sections'
import { getPayloadClient } from '@/lib/payload/client'

export const dynamic = 'force-dynamic'

export default async function ManagePage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!Object.hasOwn(sections, section) && !['fotos', 'instellingen', 'afbeeldingen', 'account'].includes(section)) notFound()

  const payload: any = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/bewerken/beheer/${section}`)}`)

  return section === 'fotos' ? <Photos /> : <Manage section={section} user={{ id: user.id, email: user.email }} />
}
