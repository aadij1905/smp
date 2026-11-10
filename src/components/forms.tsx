'use client'

import { startTransition, useActionState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { submitEnquiry, submitVendor, sendOtp, verifyOtp, type FormState } from '@/app/(frontend)/actions'

export function EnquiryForm({ services, source }: { services: string[]; source: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEnquiry, {})
  if (state.ok)
    return (
      <div className="notice success" role="status">
        <strong>Thank you, we've received your enquiry.</strong> Our team will get back to you within one business day.
      </div>
    )
  return (
    <form onSubmit={keep(action)} className="form">
      <input type="hidden" name="source" value={source} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
      <div className="grid2">
        <label>Full name*<input name="name" required maxLength={200} autoComplete="name" /></label>
        <label>Company<input name="company" maxLength={200} autoComplete="organization" /></label>
        <label>Email*<input name="email" type="email" required autoComplete="email" /></label>
        <label>Phone*<input name="phone" type="tel" required title="10-digit Indian mobile number" autoComplete="tel" /></label>
        <label>State and city<input name="city" maxLength={100} placeholder="e.g. Haryana, Gurugram" /></label>
        <label>Industry or business activity<input name="industry" maxLength={200} /></label>
        <label>
          Service of interest
          <select name="service" defaultValue="">
            <option value="">Select a service</option>
            {services.map((s) => <option key={s}>{s}</option>)}
            <option>Other</option>
          </select>
        </label>
        <label>
          Preferred method of contact
          <select name="preferredContact" defaultValue="">
            <option value="">No preference</option>
            <option>Phone</option>
            <option>Email</option>
            <option>WhatsApp</option>
          </select>
        </label>
      </div>
      <label>Brief description of your requirement*<textarea name="message" required rows={4} maxLength={3000} /></label>
      {state.error && <p className="notice error" role="alert">{state.error}</p>}
      {consent}
      <button className="btn" disabled={pending}>{pending ? 'Sending…' : 'Send enquiry'}</button>
    </form>
  )
}

const consent = (
  <p className="consent">
    By submitting, you agree to our <Link href="/privacy">Privacy Policy</Link> and <Link href="/terms">Terms of Use</Link>.
  </p>
)

// React 19 resets a <form action> after every submit, wiping the visitor's input when the server rejects it.
// Submitting through onSubmit keeps what they typed.
const keep = (action: (fd: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const fd = new FormData(e.currentTarget)
  startTransition(() => action(fd))
}

type ServiceGroup = { label: string; services: { id: number | string; title: string }[] }

export function VendorForm({ groups }: { groups: ServiceGroup[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitVendor, {})
  if (state.ok)
    return (
      <div className="notice success" role="status">
        <strong>Thank you for registering.</strong> Our team will review your submission and contact you regarding suitability, verification and next steps.
      </div>
    )
  return (
    <form onSubmit={keep(action)} className="form">
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
      <div className="grid2">
        <label>Full name or firm name*<input name="company" required maxLength={200} autoComplete="organization" /></label>
        <label>Contact person*<input name="contactPerson" required maxLength={200} autoComplete="name" /></label>
        <label>Email*<input name="email" type="email" required autoComplete="email" /></label>
        <label>Phone*<input name="phone" type="tel" required title="10-digit Indian mobile number" autoComplete="tel" /></label>
        <label>City*<input name="city" required maxLength={100} /></label>
        <label>States / cities you cover<input name="statesServed" maxLength={500} placeholder="e.g. Delhi NCR, Haryana" /></label>
        <label>Years in business<input name="experienceYears" type="number" min={0} max={100} /></label>
        <label>GSTIN<input name="gstin" maxLength={15} pattern="[0-9A-Za-z]{15}" title="15-character GSTIN" placeholder="e.g. 07AAACA1234A1ZM" /></label>
      </div>
      <label>Website<input name="website" type="url" placeholder="https://" /></label>
      <fieldset className="checks">
        <legend>Services you can deliver</legend>
        {groups.map((g) => (
          <div key={g.label}>
            <p>{g.label}</p>
            {g.services.map((s) => (
              <label key={s.id} className="check">
                <input type="checkbox" name="services" value={String(s.id)} /> {s.title}
              </label>
            ))}
          </div>
        ))}
      </fieldset>
      <label>Qualifications and experience<textarea name="about" rows={4} maxLength={3000} placeholder="Business constitution, professional qualifications, relevant experience, registrations held…" /></label>
      {state.error && <p className="notice error" role="alert">{state.error}</p>}
      {consent}
      <button className="btn" disabled={pending}>{pending ? 'Submitting…' : 'Register as an associate'}</button>
    </form>
  )
}

export function OtpGate() {
  const router = useRouter()
  const [sent, send, sending] = useActionState<FormState, FormData>(sendOtp, {})
  const [checked, verify, verifying] = useActionState<FormState, FormData>(async (prev, fd) => {
    const res = await verifyOtp(prev, fd)
    if (res.ok) router.refresh()
    return res
  }, {})
  const email = checked.email || sent.email

  if (checked.ok) return <div className="notice success" role="status">Verified. Your downloads are unlocked.</div>
  return (
    <div className="otp">
      {sent.step !== 'code' ? (
        <form onSubmit={keep(send)} className="form">
          <p>Verify your email to unlock protected documents. We'll send you a 6-digit code.</p>
          <div className="grid2">
            <label>Name<input name="name" autoComplete="name" /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
          </div>
          <label>Email*<input name="email" type="email" required autoComplete="email" /></label>
          {sent.error && <p className="notice error" role="alert">{sent.error}</p>}
          {consent}
          <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send code'}</button>
        </form>
      ) : (
        <>
          <form onSubmit={keep(verify)} className="form">
            <p>Enter the code sent to <strong>{email}</strong>. It expires in 10 minutes.</p>
            <input type="hidden" name="email" value={email} />
            <label>
              Verification code
              <input name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoComplete="one-time-code" />
            </label>
            {(checked.error || sent.error) && <p className="notice error" role="alert">{checked.error || sent.error}</p>}
            <button className="btn" disabled={verifying}>{verifying ? 'Checking…' : 'Verify'}</button>
          </form>
          <form action={send}>
            <input type="hidden" name="email" value={email} />
            <button className="link" disabled={sending}>Resend code</button>
          </form>
        </>
      )}
    </div>
  )
}
