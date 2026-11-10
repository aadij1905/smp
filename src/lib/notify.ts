import type { CollectionAfterChangeHook } from 'payload'
import { pushToSheet } from './sheet'

type Row = [label: string, value: unknown]

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** afterChange hook: on create, email the enquiry recipient and append a row to the Google Sheet. */
export const notifyOnCreate =
  (type: string, subject: (doc: any) => string, rows: (doc: any, context: Record<string, unknown>) => Row[]): CollectionAfterChangeHook =>
  async ({ doc, operation, req, context }) => {
    if (operation !== 'create') return doc
    const settings = await req.payload.findGlobal({ slug: 'settings', req })
    const to = settings.enquiryRecipient || settings.email
    const r = rows(doc, context)
    // Don't fail the visitor's submission if email/sheet is down; it's stored already.
    const results = await Promise.allSettled([
      to &&
        req.payload.sendEmail({
          to,
          replyTo: doc.email,
          subject: subject(doc),
          html: `<table>${r.map(([k, v]) => `<tr><th align="left">${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>`,
        }),
      pushToSheet({ type, ...Object.fromEntries(r.map(([k, v]) => [k.toLowerCase(), v ?? ''])) }),
    ])
    results.forEach((x) => x.status === 'rejected' && req.payload.logger.error({ err: x.reason }, `${type} notify failed`))
    return doc
  }
