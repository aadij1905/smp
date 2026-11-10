import { createServer } from 'http'
import type { AddressInfo } from 'net'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { pushToSheet } from '@/lib/sheet'

// Mimics Apps Script: the POST runs doPost, then 302s to a GET that returns its output.
let reply = 'ok'
let got: Record<string, unknown> = {}
const server = createServer((req, res) => {
  if (req.method === 'POST') {
    let b = ''
    req.on('data', (c) => (b += c)).on('end', () => {
      got = JSON.parse(b)
      res.writeHead(302, { Location: '/result' }).end()
    })
  } else res.end(reply)
})

describe('pushToSheet', () => {
  beforeAll(async () => {
    await new Promise<void>((r) => server.listen(0, r))
    process.env.GOOGLE_SHEET_WEBHOOK_URL = `http://localhost:${(server.address() as AddressInfo).port}/exec`
    process.env.GOOGLE_SHEET_SECRET = 's3cret'
  })
  afterAll(() => {
    delete process.env.GOOGLE_SHEET_WEBHOOK_URL
    server.close()
  })

  it('sends the row with the secret and follows the redirect', async () => {
    reply = 'ok'
    await pushToSheet({ type: 'enquiry', name: 'A' })
    expect(got).toMatchObject({ secret: 's3cret', type: 'enquiry', name: 'A' })
  })

  it('throws when the script rejects the secret', async () => {
    reply = 'forbidden'
    await expect(pushToSheet({ type: 'enquiry' })).rejects.toThrow(/forbidden/)
  })
})
