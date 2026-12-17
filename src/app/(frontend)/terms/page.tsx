import type { Metadata } from 'next'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getSettings, payload } from '@/lib/data'

export const revalidate = 3600
export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms and conditions for using the Skill Matrix Partners website, downloads and vendor registration.',
}

export default async function Terms() {
  const page = await (await payload()).find({ collection: 'pages', where: { slug: { equals: 'terms' } }, limit: 1 }).then((r) => r.docs[0])
  if (page) {
    return (
      <>
        <section className="page-head"><div className="wrap"><h1>{page.title}</h1></div></section>
        <section className="section">
          <div className="wrap prose">
            {page.updated && <p className="muted">{page.updated}</p>}
            <RichText data={page.body} />
          </div>
        </section>
      </>
    )
  }
  const s = await getSettings()
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Terms of Use</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <p className="muted">Last updated: 31 October 2026</p>
          <p>
            These terms govern your use of this website, operated by Skill Matrix Partners. By using the website or submitting a form, you
            agree to them. If you do not agree, please do not use the website.
          </p>

          <h2>1. Information only, not professional advice</h2>
          <p>
            Content on this website, including articles, videos and downloadable documents, is general information about compliance, labour
            law, HR, payroll and registrations. It is not legal, tax or professional advice for your situation, and reading it does not create
            a client relationship. Laws and government procedures change often; please consult us before acting on any of it. A client
            relationship begins only when we agree the scope and fees with you in writing.
          </p>

          <h2>2. Your use of the website</h2>
          <ul>
            <li>Give accurate, current information in the forms, and use only your own contact details or details you are authorised to share.</li>
            <li>Do not try to break, overload or gain unauthorised access to the website or its admin area, or submit forms automatically.</li>
            <li>Do not upload or send unlawful, misleading or harmful content.</li>
          </ul>

          <h2>3. Downloads</h2>
          <p>
            Some documents require email verification. Downloaded material is for your own internal use. You may not resell, republish or
            pass it off as your own without our written permission.
          </p>

          <h2>4. Vendor registration</h2>
          <ul>
            <li>Registering does not guarantee approval, onboarding or any volume of work. We approve or reject registrations at our discretion.</li>
            <li>You confirm that the firm details, GSTIN and licences you give us are true, and you will tell us if they change.</li>
            <li>Engagements, fees and payment terms for any assignment will be agreed separately in writing.</li>
            <li>You will keep confidential any client information we share with you and use it only for the assigned work.</li>
          </ul>

          <h2>5. Intellectual property</h2>
          <p>
            The website, its text, design, logo and documents belong to Skill Matrix Partners or its licensors. You may view and print pages
            for personal reference. Any other use needs our written permission.
          </p>

          <h2>6. Third-party links</h2>
          <p>
            Links to government portals, YouTube, WhatsApp or other websites are for convenience. We do not control those sites and are not
            responsible for their content or privacy practices.
          </p>

          <h2>7. Limitation of liability</h2>
          <p>
            The website is provided &ldquo;as is&rdquo;. We try to keep it accurate and available but do not promise that it is error-free or
            uninterrupted. To the extent the law allows, we are not liable for any loss arising from your use of, or reliance on, the website
            or its content. Our liability for services we actually provide is governed by the engagement terms agreed with you.
          </p>

          <h2>8. Indemnity</h2>
          <p>You agree to compensate us for any loss we suffer because you broke these terms or gave us false information.</p>

          <h2>9. Privacy</h2>
          <p>
            Our <Link href="/privacy">Privacy Policy</Link> explains how we handle the personal data you give us.
          </p>

          <h2>10. Governing law</h2>
          <p>These terms are governed by the laws of India. The courts at New Delhi have exclusive jurisdiction over any dispute.</p>

          <h2>11. Changes and contact</h2>
          <p>
            We may update these terms at any time; the date at the top shows the latest version. Questions? Write to{' '}
            <a href={`mailto:${s.email}`}>{s.email}</a>.
          </p>
        </div>
      </section>
    </>
  )
}
