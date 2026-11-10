import { test, expect } from '@playwright/test'
import { createHmac } from 'crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

// Assumes `npm run seed` has been run and the dev server is up.
const B = 'http://localhost:3000'
const run = Date.now()
const db = () => getPayload({ config })

test.afterAll(async () => {
  const p = await db()
  const like = { contains: `qa${run}` }
  await p.delete({ collection: 'enquiries', where: { email: like } })
  await p.delete({ collection: 'vendors', where: { email: like } })
  await p.delete({ collection: 'verifications', where: { email: like } })
  await p.delete({ collection: 'downloads', where: { title: { equals: `QA ${run}` } } })
})

test('homepage renders seeded services', async ({ page }) => {
  await page.goto(B)
  await expect(page).toHaveTitle(/Skill Matrix Partners/)
  await expect(page.getByRole('heading', { name: 'End-to-end Compliance Services' })).toBeVisible()
})

test('mobile menu closes after picking a link', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto(B)
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true')
  const nav = page.getByRole('navigation')
  // Submenus start collapsed on mobile and expand on tap without closing the menu.
  await expect(nav.getByRole('link', { name: 'Overview' })).toBeHidden()
  await nav.getByRole('button', { name: 'About Us' }).click()
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true')
  await nav.getByRole('link', { name: 'Overview' }).click()
  await expect(page).toHaveURL(`${B}/about`)
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false')
})

test('enquiry form saves the enquiry and links the service', async ({ page }) => {
  const email = `qa${run}-enq@example.com`
  await page.goto(`${B}/contact`)
  const f = page.locator('form.form')
  await f.getByLabel('Full name*').fill('QA Tester')
  await f.getByLabel('Email*').fill(email)
  await f.getByLabel('Phone*').fill('011 2345 6789') // landline: refused
  await f.getByLabel('State and city').fill('Gurgaon')
  await f.getByLabel('Service of interest').selectOption('PF & ESI')
  await f.getByLabel('Brief description of your requirement*').fill('Need PF registration <script>alert(1)</script>')
  await f.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(f.getByRole('alert')).toContainText('10-digit Indian mobile')
  await f.getByLabel('Phone*').fill('+91 98765 43210')
  await f.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('status')).toContainText("we've received your enquiry")

  const { docs } = await (await db()).find({ collection: 'enquiries', where: { email: { equals: email } }, depth: 1 })
  expect(docs).toHaveLength(1)
  expect(docs[0].source).toBe('/contact')
  expect(docs[0].status).toBe('new')
  expect(docs[0].phone).toBe('+919876543210')
  expect((docs[0].services as { title: string }[]).map((s) => s.title)).toEqual(['PF & ESI'])
})

test('enquiry honeypot silently drops bots', async ({ page }) => {
  const email = `qa${run}-bot@example.com`
  await page.goto(`${B}/contact`)
  const f = page.locator('form.form')
  await f.locator('input[name=website]').fill('http://spam', { force: true })
  await f.getByLabel('Full name*').fill('Bot')
  await f.getByLabel('Email*').fill(email)
  await f.getByLabel('Phone*').fill('9876543210')
  await f.getByLabel('Brief description of your requirement*').fill('spam')
  await f.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('status')).toBeVisible()
  expect((await (await db()).count({ collection: 'enquiries', where: { email: { equals: email } } })).totalDocs).toBe(0)
})

test('vendor form checks GSTIN, registers, and refuses duplicates', async ({ page }) => {
  const email = `qa${run}-ven@example.com`
  await page.goto(`${B}/register-vendor`)
  const f = page.locator('form.form')
  await f.getByLabel('Full name or firm name*').fill('QA Compliance LLP')
  await f.getByLabel('Contact person*').fill('QA Vendor')
  await f.getByLabel('Email*').fill(email)
  await f.getByLabel('Phone*').fill('9876543210')
  await f.getByLabel('City*').fill('Delhi')
  await f.getByLabel('States / cities you cover').fill('Haryana, Delhi NCR')
  await f.getByLabel('PF & ESI').check()
  await f.getByLabel('Fire NOC').check()
  await f.getByLabel('GSTIN').fill('ABCDEFGHIJKLMNO') // 15 chars passes the HTML pattern, fails the server check
  await f.getByRole('button', { name: 'Register as an associate' }).click()
  await expect(f.getByRole('alert')).toContainText('15 characters')
  // The visitor's input must survive a server-side rejection.
  await expect(f.getByLabel('Full name or firm name*')).toHaveValue('QA Compliance LLP')
  await expect(f.getByLabel('PF & ESI')).toBeChecked()

  await f.getByLabel('GSTIN').fill('07aaaca1234a1z5') // right shape, wrong check digit
  await f.getByRole('button', { name: 'Register as an associate' }).click()
  await expect(f.getByRole('alert')).toContainText('check digit')

  await f.getByLabel('GSTIN').fill('07aaaca1234a1zm')
  await f.getByRole('button', { name: 'Register as an associate' }).click()
  await expect(page.getByRole('status')).toContainText('Thank you for registering')

  const { docs } = await (await db()).find({ collection: 'vendors', where: { email: { equals: email } }, depth: 1 })
  expect(docs).toHaveLength(1)
  expect(docs[0].gstin).toBe('07AAACA1234A1ZM')
  expect(docs[0].phone).toBe('+919876543210')
  expect((docs[0].services as { title: string }[]).map((s) => s.title).sort()).toEqual(['Fire NOC', 'PF & ESI'])

  // Same GSTIN under another email is refused.
  await page.goto(`${B}/register-vendor`)
  await f.getByLabel('Full name or firm name*').fill('QA Copy LLP')
  await f.getByLabel('Contact person*').fill('QA Copy')
  await f.getByLabel('Email*').fill(`qa${run}-ven2@example.com`)
  await f.getByLabel('Phone*').fill('9876543211')
  await f.getByLabel('City*').fill('Delhi')
  await f.getByLabel('GSTIN').fill('07AAACA1234A1ZM')
  await f.getByRole('button', { name: 'Register as an associate' }).click()
  await expect(f.getByRole('alert')).toContainText('already registered')
})

test('OTP gate: wrong code, lockout, then unlock', async ({ page, request }) => {
  const p = await db()
  const doc = await p.create({
    collection: 'downloads',
    data: { title: `QA ${run}`, visibility: 'otp', published: true },
    file: { data: Buffer.from('%PDF-1.4 qa'), mimetype: 'application/pdf', name: `qa-${run}.pdf`, size: 11 },
  })
  expect((await request.get(doc.url!)).status()).toBe(403)

  const email = `qa${run}-otp@example.com`
  await page.goto(`${B}/downloads`)
  await expect(page.getByRole('link', { name: /Verify to download/ }).first()).toBeVisible()
  const gate = page.locator('#verify')
  await gate.getByLabel('Name').fill('QA Lead')
  await gate.getByLabel('Email*').fill(email)
  await gate.getByRole('button', { name: 'Send code' }).click()
  await expect(gate).toContainText(`Enter the code sent to ${email}`)

  // Resend inside the 60s cooldown is refused.
  await gate.getByRole('button', { name: 'Resend code' }).click()
  await expect(gate.getByRole('alert')).toContainText('wait a minute')

  // Codes are only stored hashed, so plant a known one.
  const [v] = (await p.find({ collection: 'verifications', where: { email: { equals: email } } })).docs
  const codeHash = createHmac('sha256', process.env.PAYLOAD_SECRET!).update(`${email}:123456`).digest('hex')
  await p.update({ collection: 'verifications', id: v.id, data: { codeHash } })

  for (let i = 0; i < 5; i++) {
    await gate.getByLabel('Verification code').fill('000000')
    await gate.getByRole('button', { name: 'Verify' }).click()
    await expect(gate.getByRole('alert')).toContainText('Incorrect code')
    await expect(gate.getByRole('button', { name: 'Verify' })).toBeEnabled()
  }
  await gate.getByLabel('Verification code').fill('123456')
  await gate.getByRole('button', { name: 'Verify' }).click()
  await expect(gate.getByRole('alert')).toContainText('Too many attempts')

  await p.update({ collection: 'verifications', id: v.id, data: { attempts: 0 } })
  await gate.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible()
  await expect(page.locator('#verify')).toHaveCount(0)

  const res = await page.request.get(doc.url!)
  expect(res.status()).toBe(200)
  const [after] = (await p.find({ collection: 'verifications', where: { email: { equals: email } } })).docs
  expect(after.verifiedAt).toBeTruthy()
  expect(after.name).toBe('QA Lead')
})
