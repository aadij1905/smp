import type { MetadataRoute } from 'next'
import { getServices, payload, SITE_URL } from '@/lib/data'
import { FOOTER_NAV } from '@/lib/nav'
import { LIBRARY } from '@/lib/library'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, insights] = await Promise.all([
    getServices(),
    (await payload()).find({ collection: 'insights', where: { _status: { equals: 'published' } }, limit: 1000, select: { slug: true, updatedAt: true } }).then((r) => r.docs),
  ])
  return [
    { url: SITE_URL, priority: 1 },
    ...[...FOOTER_NAV.map((l) => l.href), ...LIBRARY.map((l) => `/e-library/${l.slug}`), '/privacy', '/terms'].map((href) => ({ url: SITE_URL + href })),
    ...services.map((s) => ({ url: `${SITE_URL}/services/${s.slug}`, lastModified: s.updatedAt })),
    ...insights.map((i) => ({ url: `${SITE_URL}/insights/${i.slug}`, lastModified: i.updatedAt })),
  ]
}
