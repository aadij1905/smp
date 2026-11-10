// Run: npm run updates. Same job as POST /api/cron/updates (used by the GitHub Actions schedule).
import { getPayload } from 'payload'
import config from '@payload-config'
import { runRegulatoryUpdates } from '../lib/regulatory/run'

const result = await runRegulatoryUpdates(await getPayload({ config }))
if (!result.ok) process.exitCode = 1
