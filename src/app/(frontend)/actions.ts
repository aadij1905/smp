'use server'

import { createHmac, randomInt } from 'crypto'
import { cookies, headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { pushToSheet } from '@/lib/sheet'
import { makeVerifiedToken, VERIFIED_COOKIE, VERIFIED_DAYS } from '@/lib/verified'
import { gstinError, indianMobile } from '@/lib/validate'

export type FormState = { ok?: boolean; error?: string; step?: 'code'; email?: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const OTP_TTL_MS = 10 * 60 * 1000
// Short email disclaimer from the company's DISCLAIMER document.
const EMAIL_DISCLAIMER =
  '<hr><p style="font-size:11px;color:#666">Disclaimer: This email and any attachments are intended solely for the recipient and may contain confidential information. If you have received this email in error, please notify the sender and delete it immediately. Any unauthorised use, copying, forwarding, or disclosure is prohibited. The views expressed are those of the sender unless stated otherwise. Skill Matrix Partners endeavours to ensure accuracy but shall not be responsible for errors or omissions, subject to applicable law.</p>'
const RESEND_COOLDOWN_MS = 60 * 1000
const MAX_ATTEMPTS = 5

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? '').trim().slice(0, max)
const PHONE_ERROR = 'Please enter a valid 10-digit Indian mobile number.'

export async function submitEnquiry(_: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { ok: true } // honeypot: bots fill hidden fields
  const data = {
    name: str(fd, 'name'),
    email: str(fd, 'email').toLowerCase(),
    phone: str(fd, 'phone', 20),
    company: str(fd, 'company'),
    city: str(fd, 'city'),
    industry: str(fd, 'industry'),
    preferredContact: str(fd, 'preferredContact', 20),
    service: str(fd, 'service'),
    message: str(fd, 'message', 3000),
    source: str(fd, 'source'),
  }
  if (!data.name || !data.message) return { error: 'Please fill in your name and message.' }
  if (!EMAIL_RE.test(data.email)) return { error: 'Please enter a valid email address.' }
  const phone = indianMobile(data.phone)
  if (!phone) return { error: PHONE_ERROR }
  data.phone = phone

  try {
    const payload = await getPayload({ config })
    const services = data.service
      ? (await payload.find({ collection: 'services', where: { title: { equals: data.service } }, limit: 1, depth: 0 })).docs.map((s) => s.id)
      : []
    await payload.create({ collection: 'enquiries', data: { ...data, services }, overrideAccess: true })
    return { ok: true }
  } catch {
    return { error: 'Something went wrong. Please call or email us directly.' }
  }
}

export async function submitVendor(_: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website_hp')) return { ok: true } // honeypot
  const data = {
    company: str(fd, 'company'),
    contactPerson: str(fd, 'contactPerson'),
    email: str(fd, 'email').toLowerCase(),
    phone: str(fd, 'phone', 20),
    city: str(fd, 'city', 100),
    statesServed: str(fd, 'statesServed', 500),
    experienceYears: Number(str(fd, 'experienceYears', 3)) || undefined,
    gstin: str(fd, 'gstin', 15).toUpperCase(),
    website: str(fd, 'website'),
    about: str(fd, 'about', 3000),
  }
  if (!data.company || !data.contactPerson || !data.city) return { error: 'Please fill in company, contact person and city.' }
  if (!EMAIL_RE.test(data.email)) return { error: 'Please enter a valid email address.' }
  const phone = indianMobile(data.phone)
  if (!phone) return { error: PHONE_ERROR }
  data.phone = phone
  const gstErr = data.gstin && gstinError(data.gstin)
  if (gstErr) return { error: `${gstErr} Leave it blank if unsure.` }

  try {
    const payload = await getPayload({ config })
    const dupe = await payload.count({
      collection: 'vendors',
      where: {
        and: [
          { status: { not_equals: 'rejected' } },
          { or: [{ email: { equals: data.email } }, ...(data.gstin ? [{ gstin: { equals: data.gstin } }] : [])] },
        ],
      },
      overrideAccess: true,
    })
    if (dupe.totalDocs) return { error: 'This email or GSTIN is already registered. Our team will be in touch; call us if it is urgent.' }
    const wanted = new Set(fd.getAll('services').map(String))
    const services = (
      await payload.find({ collection: 'services', where: { _status: { equals: 'published' } }, limit: 200, depth: 0 })
    ).docs.filter((s) => wanted.has(String(s.id)))
    await payload.create({
      collection: 'vendors',
      data: { ...data, services: services.map((s) => s.id) },
      context: { servicesText: services.map((s) => s.shortName || s.title).join(', ') },
      overrideAccess: true,
    })
    return { ok: true }
  } catch {
    return { error: 'Something went wrong. Please call or email us directly.' }
  }
}

const hashCode = (email: string, code: string) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET || '').update(`${email}:${code}`).digest('hex')

export async function sendOtp(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email').toLowerCase()
  if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' }
  const phone = str(fd, 'phone', 20) && indianMobile(str(fd, 'phone', 20))
  if (phone === null) return { error: PHONE_ERROR }
  const payload = await getPayload({ config })

  const { docs } = await payload.find({ collection: 'verifications', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
  const existing = docs[0]
  if (existing?.sentAt && Date.now() - new Date(existing.sentAt).getTime() < RESEND_COOLDOWN_MS) {
    return { error: 'Please wait a minute before requesting another code.', step: 'code', email }
  }

  const code = String(randomInt(100000, 1000000))
  const data = {
    email,
    name: str(fd, 'name') || existing?.name,
    phone: phone || existing?.phone,
    codeHash: hashCode(email, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
    sentAt: new Date().toISOString(),
    attempts: 0,
  }
  if (existing) await payload.update({ collection: 'verifications', id: existing.id, data, overrideAccess: true })
  else await payload.create({ collection: 'verifications', data, overrideAccess: true })

  try {
    await payload.sendEmail({
      to: email,
      subject: `${code} is your Skill Matrix Partners verification code`,
      html: `<p>Your verification code is <strong style="font-size:20px">${code}</strong>.</p><p>It expires in 10 minutes. If you didn't request this, ignore this email.</p>${EMAIL_DISCLAIMER}`,
    })
  } catch (err) {
    payload.logger.error({ err }, 'OTP email failed')
    return { error: 'Could not send the code. Please try again shortly.' }
  }
  return { step: 'code', email }
}

export async function verifyOtp(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email').toLowerCase()
  const code = str(fd, 'code', 6)
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'verifications', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
  const v = docs[0]
  const retry = { step: 'code' as const, email }

  if (!v?.codeHash || !v.expiresAt) return { error: 'Please request a code first.' }
  if (new Date(v.expiresAt).getTime() < Date.now()) return { ...retry, error: 'Code expired. Request a new one.' }
  if ((v.attempts ?? 0) >= MAX_ATTEMPTS) return { ...retry, error: 'Too many attempts. Request a new code.' }

  if (hashCode(email, code) !== v.codeHash) {
    await payload.update({ collection: 'verifications', id: v.id, data: { attempts: (v.attempts ?? 0) + 1 }, overrideAccess: true })
    return { ...retry, error: 'Incorrect code.' }
  }

  await payload.update({
    collection: 'verifications',
    id: v.id,
    data: { codeHash: null, expiresAt: null, attempts: 0, verifiedAt: new Date().toISOString() },
    overrideAccess: true,
  })
  ;(await cookies()).set(VERIFIED_COOKIE, makeVerifiedToken(email), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: VERIFIED_DAYS * 86400,
    path: '/',
  })
  await pushToSheet({ type: 'download-lead', name: v.name ?? '', email, phone: v.phone ?? '', page: (await headers()).get('referer') ?? '' }).catch(
    (err) => payload.logger.error({ err }, 'Sheet push failed'),
  )
  return { ok: true }
}
