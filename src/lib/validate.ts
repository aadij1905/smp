// Offline checks for Indian GSTINs and mobile numbers. They catch typos and made-up values,
// not whether the GSTIN is actually registered (that needs a paid GSP lookup).

const B36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
// 2-digit state code + PAN (5 letters, 4 digits, letter) + entity number + 'Z' + check character
const GSTIN_RE = /^(\d{2})[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

/** GSTN's mod-36 check character over the first 14 characters. */
const checkChar = (g: string) => {
  let sum = 0
  for (let i = 0; i < 14; i++) {
    const p = B36.indexOf(g[i]) * (i % 2 ? 2 : 1)
    sum += Math.floor(p / 36) + (p % 36)
  }
  return B36[(36 - (sum % 36)) % 36]
}

/** Expects an uppercased GSTIN. State codes: 01–38, plus 97 (other territory) and 99 (centre). */
export function gstinError(g: string): string | null {
  const m = GSTIN_RE.exec(g)
  if (!m) return 'GSTIN should be 15 characters, like 07AAACA1234A1ZM.'
  const state = Number(m[1])
  if (!((state >= 1 && state <= 38) || state === 97 || state === 99)) return 'GSTIN starts with an invalid state code.'
  if (checkChar(g) !== g[14]) return 'GSTIN check digit does not match. Please re-check the number.'
  return null
}

/** Indian mobile → "+91XXXXXXXXXX", or null. Accepts +91 / 91 / 0 prefixes, spaces and dashes. */
export function indianMobile(raw: string): string | null {
  const m = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(raw.replace(/[\s\-()]/g, ''))
  return m ? `+91${m[1]}` : null
}
