import { getPayload } from 'payload'
import config from '@payload-config'
import { cache } from 'react'

export const payload = () => getPayload({ config })

export const getSettings = cache(async () => (await payload()).findGlobal({ slug: 'settings' }))

export const getServices = cache(async () =>
  (await payload()).find({ collection: 'services', where: { _status: { equals: 'published' } }, limit: 100, sort: 'order', depth: 1 }).then((r) => r.docs),
)

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const CATEGORIES = {
  registrations: 'Registrations & Licences',
  managed: 'Managed Services',
  audit: 'Audit Services',
  legal: 'Legal Services',
} as const

// Kept in its own file so the client-side Nav can import it without pulling in Payload.
export { SERVICE_AREAS } from './serviceAreas'

export const INSIGHTS_DISCLAIMER =
  'Disclaimer: Insights articles are intended for general educational purposes and should not be treated as legal advice. Applicable requirements may vary by state, industry, establishment and individual circumstances. Readers should verify current requirements and obtain professional advice where necessary.'

export const PRESENCE: [string, string][] = [
  ['North India', 'Punjab, Himachal Pradesh, Rajasthan, Delhi (NCT), Haryana, Uttar Pradesh'],
  ['Northeast India', 'Assam, Manipur, Sikkim, Mizoram, Nagaland, Arunachal Pradesh, Tripura'],
  ['West & Central India', 'Maharashtra, Chhattisgarh'],
  ['South India', 'Tamil Nadu, Karnataka, Telangana'],
  ['East India', 'Odisha, Jharkhand'],
]

export const mediaUrl = (m: unknown) => (m && typeof m === 'object' && 'url' in m ? (m.url as string) : undefined)
