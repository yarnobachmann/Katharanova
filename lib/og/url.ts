import { createHmac, timingSafeEqual } from 'crypto'

import { payloadSecret } from '../env'

// Signed, so nobody else can make cards with their own words on this domain.
const sign = (title: string, image: string) =>
  createHmac('sha256', payloadSecret).update(`og\n${title}\n${image}`).digest('base64url').slice(0, 22)

export const ogImagePath = (title: string, image: string) =>
  `/og?${new URLSearchParams({ t: title, i: image, s: sign(title, image) })}`

export const isSigned = (title: string, image: string, signature: string) => {
  const expected = Buffer.from(sign(title, image))
  const given = Buffer.from(signature)
  return given.length === expected.length && timingSafeEqual(given, expected)
}
