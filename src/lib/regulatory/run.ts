// Fetches new circulars from official sources, keeps the ones relevant to employers, and writes a draft Insight for each.
// Called by `npm run updates` and by POST /api/cron/updates (see README). Nothing is published: drafts wait for review.
import { createHash } from 'crypto'
import type { Payload } from 'payload'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { SOURCES, fetchPdf, fetchText, type FoundItem } from './sources'
import { classify, draftArticle } from './ai'

const FIRST_RUN_DAYS = 14 // on a source's first run, only circulars this recent are processed; older ones are marked as seen
const MAX_PER_RUN = 30 // bounds API spend per run; anything over waits for the next run
const BATCH = 50

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

const slugify = (s: string, url: string) =>
  `${s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)}-${createHash('sha1').update(url).digest('hex').slice(0, 6)}`

export async function runRegulatoryUpdates(payload: Payload) {
  const log = payload.logger
  const toProcess: FoundItem[] = []

  for (const src of SOURCES) {
    let found: FoundItem[]
    try {
      found = src.parse(await fetchText(src.url))
    } catch (err) {
      log.error({ err }, `Could not read ${src.source}`)
      continue
    }
    if (!found.length) {
      log.warn(`${src.source}: no circulars found; the page layout may have changed`)
      continue
    }
    const known = new Set(
      (await payload.find({ collection: 'regulatory-updates', where: { source: { equals: src.source } }, pagination: false, select: { url: true }, depth: 0 }))
        .docs.map((d) => d.url),
    )
    const firstRun = known.size === 0
    const fresh = [...new Map(found.filter((f) => !known.has(f.url)).map((f) => [f.url, f])).values()]

    let take = fresh
    if (firstRun) {
      const cutoff = new Date(Date.now() - FIRST_RUN_DAYS * 864e5).toISOString().slice(0, 10)
      take = fresh.filter((f) => f.date && f.date >= cutoff).sort((a, b) => b.date!.localeCompare(a.date!)).slice(0, 10)
      const takeUrls = new Set(take.map((t) => t.url))
      const baseline = fresh.filter((f) => !takeUrls.has(f.url))
      for (const f of baseline)
        await payload.create({ collection: 'regulatory-updates', data: { ...f, date: f.date, status: 'baseline' }, overrideAccess: true })
      log.info(`${src.source}: first run, recorded ${baseline.length} existing circulars as already seen`)
    }
    log.info(`${src.source}: ${take.length} new circular(s) to check`)
    toProcess.push(...take)
  }

  const batch = toProcess.slice(0, MAX_PER_RUN)
  const drafts: { title: string; id: number | string }[] = []
  let checked = 0
  let ok = true
  const editorConfig = await editorConfigFactory.default({ config: payload.config })

  for (let i = 0; i < batch.length; i += BATCH) {
    const items = batch.slice(i, i + BATCH)
    let decisions: Awaited<ReturnType<typeof classify>>
    try {
      decisions = await classify(items)
    } catch (err) {
      // Nothing from this batch is saved, so these circulars are picked up again on the next run.
      log.error({ err }, 'Claude API call failed (is ANTHROPIC_API_KEY set?). Stopping; unsaved circulars will be retried next run.')
      ok = false
      break
    }
    checked += items.length
    for (const [j, item] of items.entries()) {
      const { relevant, reason } = decisions[j]
      const update = await payload.create({
        collection: 'regulatory-updates',
        data: { ...item, date: item.date ?? new Date().toISOString(), status: relevant ? 'relevant' : 'not-relevant', reason },
        overrideAccess: true,
      })
      if (!relevant) continue
      try {
        const d = await draftArticle(item, await fetchPdf(item.url))
        const insight = await payload.create({
          collection: 'insights',
          draft: true,
          data: {
            title: d.title,
            slug: slugify(d.title, item.url),
            summary: d.summary,
            date: new Date().toISOString(),
            content: convertMarkdownToLexical({ editorConfig, markdown: `${d.markdown}\n\nSource: [${item.title}](${item.url})` }),
            _status: 'draft',
          },
          overrideAccess: true,
        })
        await payload.update({ collection: 'regulatory-updates', id: update.id, data: { insight: insight.id }, overrideAccess: true })
        drafts.push({ title: d.title, id: insight.id })
        log.info(`Drafted: ${d.title}`)
      } catch (err) {
        log.error({ err }, `Draft failed for ${item.url}`)
        await payload.update({ collection: 'regulatory-updates', id: update.id, data: { error: String((err as Error).message ?? err) }, overrideAccess: true })
      }
    }
  }

  if (drafts.length) {
    const settings = await payload.findGlobal({ slug: 'settings' })
    const to = settings.enquiryRecipient || settings.email
    if (to)
      await payload.sendEmail({
        to,
        subject: `${drafts.length} new Insight draft${drafts.length > 1 ? 's' : ''} to review`,
        html: `<p>New circulars were found and draft articles written. Please review, correct and publish:</p><ul>${drafts
          .map((d) => `<li><a href="${SITE}/admin/collections/insights/${d.id}">${d.title.replace(/[<>&"]/g, '')}</a></li>`)
          .join('')}</ul>`,
      }).catch((err: unknown) => log.error({ err }, 'Review email failed'))
  }

  const result = { ok, checked, drafts: drafts.length, left: toProcess.length - batch.length }
  log.info(`Done: ${checked} checked, ${drafts.length} draft(s) written${result.left ? `, ${result.left} left for the next run` : ''}`)
  return result
}
