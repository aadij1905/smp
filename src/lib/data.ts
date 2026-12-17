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
import { SERVICE_AREAS } from './serviceAreas'
export { SERVICE_AREAS }

export const INSIGHTS_DISCLAIMER =
  'Disclaimer: Insights articles are intended for general educational purposes and should not be treated as legal advice. Applicable requirements may vary by state, industry, establishment and individual circumstances. Readers should verify current requirements and obtain professional advice where necessary.'

export const PRESENCE: [string, string][] = [
  ['North India', 'Punjab, Himachal Pradesh, Rajasthan, Delhi (NCT), Haryana, Uttar Pradesh'],
  ['Northeast India', 'Assam, Manipur, Sikkim, Mizoram, Nagaland, Arunachal Pradesh, Tripura'],
  ['West & Central India', 'Maharashtra, Chhattisgarh'],
  ['South India', 'Tamil Nadu, Karnataka, Telangana'],
  ['East India', 'Odisha, Jharkhand'],
]

export type ServiceArea = (typeof SERVICE_AREAS)[number]

// Service categories from the admin; the built-in list (lib/serviceAreas.ts) is used until some exist.
export const getServiceAreas = cache(async (): Promise<ServiceArea[]> => {
  const docs = await (await payload()).find({ collection: 'service-areas', limit: 50, sort: 'order', depth: 1 }).then((r) => r.docs)
  if (!docs.length) return SERVICE_AREAS
  return docs.map((d, i) => ({
    id: d.slug,
    icon: (d.icon ?? 'registration') as ServiceArea['icon'],
    short: d.short ?? '',
    image: mediaUrl(d.image) ?? SERVICE_AREAS[i]?.image ?? '/images/hero.jpg',
    title: d.title,
    intro: d.intro ?? '',
    items: (d.items ?? []).map((x) => x.text),
    note: d.note ?? '',
  })) as ServiceArea[]
})

export const getPresence = cache(async (): Promise<[string, string][]> => {
  const rows = (await getSettings()).presence
  return rows?.length ? rows.map((r) => [r.region, r.states ?? '']) : PRESENCE
})

export const mediaUrl = (m: unknown) => (m && typeof m === 'object' && 'url' in m ? (m.url as string) : undefined)
