import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { payload } from '@/lib/data'
import { readVerifiedToken, VERIFIED_COOKIE } from '@/lib/verified'
import { OtpGate } from '@/components/forms'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Downloads',
  description: 'Checklists, guides, templates and informational documents on statutory compliance, labour laws, HR management and business operations.',
}

const RESOURCES = [
  ['Compliance Checklists', 'Structured checklists to help businesses identify and organise relevant compliance requirements.'],
  ['Registration and Licensing Guides', 'General guidance on documentation and procedures associated with selected business registrations and licences.'],
  ['HR and Payroll Templates', 'Practical templates for employee documentation, attendance tracking, leave management and payroll coordination.'],
  ['POSH Resources', 'Educational material and general documentation checklists to help organisations understand workplace compliance requirements.'],
  ['Labour Law Audit Preparation', 'A checklist of records and documents that organisations may need to organise before a compliance review.'],
  ['Business Compliance Calendar', 'A planning resource to help businesses track potentially applicable compliance activities, filing dates and renewal requirements.'],
  ['Company and Vendor Documentation', 'General checklists for organising service agreements, vendor records and supporting documentation.'],
]

export default async function Downloads() {
  const verified = readVerifiedToken((await cookies()).get(VERIFIED_COOKIE)?.value)
  // List every published file; the file URL itself is access-controlled in the Downloads collection.
  const docs = await (await payload())
    .find({ collection: 'downloads', where: { published: { equals: true } }, limit: 200, overrideAccess: true })
    .then((r) => r.docs)
  const locked = !verified && docs.some((d) => d.visibility === 'otp')

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/registration.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Practical resources for better compliance management</h1>
          <p className="lead">
            Access useful resources designed to help businesses organise documentation, understand compliance processes and manage their
            regulatory responsibilities more effectively.
          </p>
          {verified && <p className="lead">Signed in as {verified}</p>}
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <ul className="downloads">
            {docs.length === 0 && <li>No downloads available yet.</li>}
            {docs.map((d) => {
              const open = d.visibility === 'public' || verified
              return (
                <li key={d.id}>
                  <div>
                    <h3>{d.title}</h3>
                    {d.description && <p>{d.description}</p>}
                  </div>
                  {open ? (
                    <a className="btn btn-sm" href={d.url!} download>Download</a>
                  ) : (
                    <a className="btn btn-sm btn-ghost" href="#verify">Verify to download</a>
                  )}
                </li>
              )
            })}
          </ul>
          {locked && <aside className="card sticky" id="verify"><h3>Unlock protected downloads</h3><OtpGate /></aside>}
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <h2>What the resource centre covers</h2>
          <ul className="why">
            {RESOURCES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>Need help applying these resources to your business?</h2>
          <p>
            Every business has different compliance requirements depending on its location, industry, size and activities. If you need help
            interpreting a checklist or identifying the services applicable to your organisation, contact us for further assistance.
          </p>
          <Link href="/contact" className="btn">Request a Consultation</Link>
        </div>
      </section>
    </>
  )
}
