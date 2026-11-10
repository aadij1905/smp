import { createHmac, timingSafeEqual } from 'crypto'

// Signed cookie proving a visitor verified their email via OTP.
export const VERIFIED_COOKIE = 'amz_verified'
export const VERIFIED_DAYS = 30

const sign = (payload: string) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET || '').update(payload).digest('base64url')

export function makeVerifiedToken(email: string) {
  const payload = `${Buffer.from(email).toString('base64url')}.${Date.now() + VERIFIED_DAYS * 864e5}`
  return `${payload}.${sign(payload)}`
}

/** Returns the verified email, or null if the token is missing, forged or expired. */
export function readVerifiedToken(token?: string | null): string | null {
  if (!token) return null
  const [email, exp, sig] = token.split('.')
  if (!email || !exp || !sig) return null
  const expected = Buffer.from(sign(`${email}.${exp}`))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  if (Number(exp) < Date.now()) return null
  return Buffer.from(email, 'base64url').toString()
}

export function readVerifiedFromHeaders(headers: Headers) {
  const cookie = headers.get('cookie') || ''
  const match = cookie.match(new RegExp(`(?:^|; )${VERIFIED_COOKIE}=([^;]+)`))
  return readVerifiedToken(match?.[1])
}
