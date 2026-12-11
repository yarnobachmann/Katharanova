import { permanentRedirect, redirect } from 'next/navigation'

// Names a page has had, or may still get in the admin. The first name in each row is the one we want to keep.
export const movedTreatments = [
  ['trance-healing', 'transheling', 'transhealing'],
  ['systeemopstelling', 'systeemopstellingen', 'opstelling'],
  ['belemmerende-overtuigingen', 'innerlijke-werk', 'innerlijk-werk'],
  ['sjamanistische-systeemopstelling', 'sjamanistische-systeemopstelling-1']
]
export const movedWorkshops = [['oceandrum', 'oceandrum2'], ['rainstick', 'rainstick2']]
export const movedPosts = [['mijn-verhaal', 'test-blog']]

// For an address without a page: go to the name that does exist. Only a move to the wanted name is permanent,
// so renaming a page later never leaves a browser going back and forth.
export function followMove(rows: string[][], slug: string, existing: string[], base: string) {
  const row = rows.find((names) => names.includes(slug))
  const target = row?.find((name) => name !== slug && existing.includes(name))
  if (!row || !target) return
  if (target === row[0]) permanentRedirect(`${base}/${target}`)
  redirect(`${base}/${target}`)
}
