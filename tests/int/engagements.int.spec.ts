import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

let p: Payload
const tag = `qa${Date.now()}`
const ids: { enq?: number; ven?: number } = {}

describe('engagement rules', () => {
  beforeAll(async () => {
    p = await getPayload({ config: await config })
    ids.enq = (await p.create({ collection: 'enquiries', data: { name: 'QA Client', email: `${tag}@c.com`, phone: '9876543210', message: 'x', services: [7] } })).id
    ids.ven = (await p.create({ collection: 'vendors', data: { company: 'QA Vendor', contactPerson: 'V', email: `${tag}@v.com`, phone: '9876543210', city: 'Delhi', services: [7] } })).id
  })

  afterAll(async () => {
    await p.delete({ collection: 'engagements', where: { client: { equals: ids.enq } } })
    await p.delete({ collection: 'enquiries', id: ids.enq! })
    await p.delete({ collection: 'vendors', id: ids.ven! })
  })

  const map = () => p.create({ collection: 'engagements', data: { client: ids.enq!, vendor: ids.ven!, services: [7] } })

  it('refuses mapping until both sides are approved', async () => {
    await expect(map()).rejects.toThrow(/must be Approved/)
    await p.update({ collection: 'enquiries', id: ids.enq!, data: { status: 'approved' } })
    await expect(map()).rejects.toThrow(/Vendor .* must be Approved/)
  })

  it('maps once, refuses duplicates, and stays editable after the client closes', async () => {
    await p.update({ collection: 'vendors', id: ids.ven!, data: { status: 'active' } })
    const e = await map()
    expect(e.title).toBe('QA Client ↔ QA Vendor')
    await expect(map()).rejects.toThrow(/already mapped/)

    await p.update({ collection: 'enquiries', id: ids.enq!, data: { status: 'closed' } })
    const done = await p.update({ collection: 'engagements', id: e.id, data: { status: 'completed' } })
    expect(done.status).toBe('completed')
  })
})
