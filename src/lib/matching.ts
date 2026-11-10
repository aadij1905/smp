// Client ↔ vendor matching on services + location. Used by the admin "Suggested" panels now,
// and meant to drive automatic mapping in Phase 2.

export const CLIENT_MAPPABLE = ['approved', 'converted'] as const
export const VENDOR_MAPPABLE = ['approved', 'active'] as const

type Rel = number | string | { id: number | string } | null | undefined
const ids = (rels?: Rel[] | null) => new Set((rels ?? []).map((r) => String(r && typeof r === 'object' ? r.id : r)))

const ALIASES: Record<string, string> = {
  gurgaon: 'gurugram', bombay: 'mumbai', bangalore: 'bengaluru', madras: 'chennai', calcutta: 'kolkata',
  'new delhi': 'delhi', poona: 'pune', baroda: 'vadodara',
}
const NCR = new Set(['delhi', 'gurugram', 'noida', 'greater noida', 'faridabad', 'ghaziabad', 'delhi ncr', 'ncr'])

const norm = (s?: string | null) => {
  const t = (s ?? '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()
  return ALIASES[t] ?? t
}

// ponytail: city/alias string match only; no city→state lookup, so "Pune" won't match a vendor covering "Maharashtra". Add a city→state table if that matters.
export function locationMatches(clientCity?: string | null, vendorCity?: string | null, statesServed?: string | null) {
  const c = norm(clientCity)
  if (!c) return false
  const areas = [vendorCity, ...(statesServed ?? '').split(/[,;/]|\band\b/)].map(norm).filter(Boolean)
  return areas.some((a) => a === c || (NCR.has(a) && NCR.has(c)) || a.includes(c) || c.includes(a))
}

export type Match = { serviceIds: string[]; city: boolean; score: number }

/** Shared services count most; a location match adds one. No shared service → no match. */
export function match(
  client: { services?: Rel[] | null; city?: string | null },
  vendor: { services?: Rel[] | null; city?: string | null; statesServed?: string | null },
): Match | null {
  const v = ids(vendor.services)
  const serviceIds = [...ids(client.services)].filter((id) => v.has(id))
  if (!serviceIds.length) return null
  const city = locationMatches(client.city, vendor.city, vendor.statesServed)
  return { serviceIds, city, score: serviceIds.length * 2 + (city ? 1 : 0) }
}

