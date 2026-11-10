import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

test.describe('Admin Panel', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()

    const context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto('http://localhost:3000/admin')
    await expect(page).toHaveURL('http://localhost:3000/admin')
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users')
    await expect(page).toHaveURL(/\/admin\/collections\/users(\?|$)/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })

  test('maps an approved client to a suggested vendor', async () => {
    const p = await getPayload({ config })
    const tag = `qa${Date.now()}`
    const enq = await p.create({ collection: 'enquiries', data: { name: 'QA Map Client', email: `${tag}@c.com`, phone: '9876543210', city: 'Gurgaon', message: 'x', services: [7], status: 'approved' } })
    const ven = await p.create({ collection: 'vendors', data: { company: `QA Map Vendor ${tag}`, contactPerson: 'V', email: `${tag}@v.com`, phone: '9876543210', city: 'Delhi', services: [7], status: 'active' } })
    try {
      await page.goto(`http://localhost:3000/admin/collections/enquiries/${enq.id}`)
      const row = page.locator('.smp-suggest tr', { hasText: ven.company })
      await expect(row).toContainText('✓ Delhi') // Gurgaon client ↔ Delhi vendor counts as NCR
      await row.getByRole('button', { name: /Map/ }).click()
      await expect(page.locator('.smp-suggest tr', { hasText: ven.company })).toHaveCount(0)
      const { docs } = await p.find({ collection: 'engagements', where: { client: { equals: enq.id } } })
      expect(docs.map((d) => d.title)).toEqual([`QA Map Client ↔ ${ven.company}`])
    } finally {
      await p.delete({ collection: 'engagements', where: { client: { equals: enq.id } } })
      await p.delete({ collection: 'enquiries', id: enq.id })
      await p.delete({ collection: 'vendors', id: ven.id })
    }
  })
})
