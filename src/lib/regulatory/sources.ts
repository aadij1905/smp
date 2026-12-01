// Reads the circular listings of official sources. Only sites that allow automated access are listed here:
// labour.gov.in and pib.gov.in block bots, so they are left out rather than worked around.

export type Source = 'esic' | 'epfo'
export type FoundItem = { source: Source; title: string; url: string; date?: string }

const USER_AGENT = 'SkillMatrixPartnersBot/1.0 (regulatory updates reader)'

export const fetchText = async (url: string) => {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${url} returned ${res.status}`)
  return res.text()
}

// Titles of circulars that only concern the department itself (staff, hospitals, tenders, holidays). Everything else is shown.
// ponytail: keyword match on the title; a circular with an unusual title can slip either way, so admins can flip its status.
const INTERNAL =
  /\b(transfers?|postings?|promotions?|recruitment|appointments?|deputation|vacanc(y|ies)|seniority|pay fixation|apar|disciplinary|tenders?|holidays?|ltc|leave travel|hospitals?|medical college|dispensar(y|ies)|empanelment|office orders?|manpower|service records?|cghs|nps)\b|कार्यालय आदेश/i

/** The matched word if the title looks internal to the department, otherwise undefined. */
export const internalMatch = (title: string) => title.match(INTERNAL)?.[0]

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
export const cleanText = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#\d+|\w+);/g, (m, e: string) => (e[0] === '#' ? String.fromCharCode(Number(e.slice(1))) : (ENTITIES[e] ?? m)))
    .replace(/\s+/g, ' ')
    .trim()

/** ESIC circulars table: one <tr> per circular, the first PDF link is the circular, the yyyy-mm-dd cell is the publish date. */
export const parseEsic = (html: string): FoundItem[] =>
  [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].flatMap(([, row]) => {
    const link = row.match(/<a href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/i)
    if (!link) return []
    const title = cleanText(link[2]).replace(/-\s*PDF\b.*$/i, '').trim()
    const date = row.match(/<td>\s*(\d{4}-\d{2}-\d{2})\s*<\/td>/)?.[1]
    return title ? [{ source: 'esic' as const, title, url: new URL(link[1], 'https://esic.gov.in').href, date }] : []
  })

/** EPFO circulars page: one .download-box per circular with an h3 title and a "View PDF" link. Dates only appear inside some titles. */
export const parseEpfo = (html: string): FoundItem[] =>
  [...html.matchAll(/<h3 class="download-title">([\s\S]*?)<\/h3>[\s\S]*?<a href="([^"]+)"/g)].flatMap(([, rawTitle, href]) => {
    const title = cleanText(rawTitle)
    const d = title.match(/dated\s+(\d{1,2})[./-](\d{1,2})[./-](20\d\d)/i)
    const date = d ? `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : undefined
    return title ? [{ source: 'epfo' as const, title, url: new URL(href, 'https://www.epfo.gov.in').href, date }] : []
  })

export const SOURCES: { source: Source; url: string; parse: (html: string) => FoundItem[] }[] = [
  { source: 'esic', url: 'https://esic.gov.in/circulars', parse: parseEsic },
  { source: 'epfo', url: 'https://www.epfo.gov.in/circulars/', parse: parseEpfo },
]
