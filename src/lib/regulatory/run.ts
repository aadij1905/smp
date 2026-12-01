// Fetches new circulars from official sources and saves each one with a link to the official PDF.
// Called by `npm run updates` and by POST /api/cron/updates (see README). Titles that look internal to the department
// are saved as "Not relevant" and stay off the site; admins can change any row's status.
import type { Payload } from 'payload'
import { SOURCES, fetchText, internalMatch, type FoundItem } from './sources'

const FIRST_RUN_DAYS = 30 // on a source's first run, only circulars this recent are shown; older ones are marked as seen

export async function runRegulatoryUpdates(payload: Payload) {
  const log = payload.logger
  let ok = true
  let shown = 0
  let hidden = 0

  for (const src of SOURCES) {
    let found: FoundItem[]
    try {
      found = src.parse(await fetchText(src.url))
    } catch (err) {
      log.error({ err }, `Could not read ${src.source}`)
      ok = false
      continue
    }
    if (!found.length) {
      log.warn(`${src.source}: no circulars found; the page layout may have changed`)
      ok = false
      continue
    }
    const known = new Set(
      (await payload.find({ collection: 'regulatory-updates', where: { source: { equals: src.source } }, pagination: false, select: { url: true }, depth: 0 }))
        .docs.map((d) => d.url),
    )
    const firstRun = known.size === 0
    const cutoff = new Date(Date.now() - FIRST_RUN_DAYS * 864e5).toISOString().slice(0, 10)
    const fresh = [...new Map(found.filter((f) => !known.has(f.url)).map((f) => [f.url, f])).values()]

    for (const item of fresh) {
      const match = internalMatch(item.title)
      const status = firstRun && !(item.date && item.date >= cutoff) ? 'baseline' : match ? 'not-relevant' : 'relevant'
      await payload.create({
        collection: 'regulatory-updates',
        data: { ...item, date: item.date ?? new Date().toISOString(), status, reason: match ? `Title mentions "${match}"` : undefined },
        overrideAccess: true,
      })
      if (status === 'relevant') shown++
      if (status === 'not-relevant') hidden++
    }
    log.info(`${src.source}: ${fresh.length} new circular(s)`)
  }

  log.info(`Done: ${shown} shown on the site, ${hidden} hidden as internal`)
  return { ok, shown, hidden }
}
