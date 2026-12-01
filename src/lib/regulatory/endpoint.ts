import { timingSafeEqual } from 'crypto'
import type { Endpoint } from 'payload'
import { runRegulatoryUpdates } from './run'

let running = false

const authorised = (header: string | null) => {
  const secret = process.env.CRON_SECRET
  if (!secret || !header) return false
  const a = Buffer.from(header)
  const b = Buffer.from(`Bearer ${secret}`)
  return a.length === b.length && timingSafeEqual(a, b)
}

// POST /api/cron/updates with "Authorization: Bearer <CRON_SECRET>". Called on the 1st and 16th of each month by .github/workflows/regulatory-updates.yml.
export const cronUpdates: Endpoint = {
  path: '/cron/updates',
  method: 'post',
  handler: async (req) => {
    if (!authorised(req.headers.get('authorization'))) return Response.json({ error: 'Not found' }, { status: 404 })
    if (running) return Response.json({ error: 'Already running' }, { status: 409 })
    running = true
    try {
      const result = await runRegulatoryUpdates(req.payload)
      return Response.json(result, { status: result.ok ? 200 : 500 })
    } finally {
      running = false
    }
  },
}
