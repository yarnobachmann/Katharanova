export const maxContactReasonLength = 80

export const defaultContactReasonChoices = [
  'Weet ik nog niet',
  'Transheling',
  'Opstelling',
  'Innerlijke werk',
  'Workshop',
  'Kennismakingsgesprek'
].join('\n')

export function parseContactReasons(choices: string): string[] {
  return [...new Set(choices.split(/\r?\n/).map((choice) => choice.trim()).filter(Boolean))]
}

export function getContactReasons(choices?: string | null): string[] {
  const reasons = parseContactReasons(choices ?? '').filter((choice) => choice.length <= maxContactReasonLength)
  return reasons.length ? reasons : parseContactReasons(defaultContactReasonChoices)
}
