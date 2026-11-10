import type { Metadata } from 'next'
import { CATEGORIES, getServices } from '@/lib/data'
import { VendorForm } from '@/components/forms'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'Partner With Us',
  description: 'Compliance consultants, lawyers, HR professionals and licensing specialists: join the Skill Matrix Partners professional network across India.',
}

const WHO = [
  'Statutory compliance consultants',
  'Labour law professionals',
  'Lawyers and legal service providers',
  'HR and payroll specialists',
  'Factory and industrial licensing consultants',
  'Environmental compliance professionals',
  'Business registration specialists',
  'Other relevant professional service providers',
]

const BENEFITS = [
  ['Suitable assignments', 'Opportunities to receive suitable service assignments.'],
  ['Wider client network', 'Access to a wider client network.'],
  ['Structured coordination', 'Professional coordination and structured communication.'],
  ['Expand your reach', 'Opportunities to expand service reach beyond your existing geography.'],
  ['Long-term collaboration', 'Potential for long-term professional collaboration.'],
]

export default async function RegisterVendor() {
  const services = await getServices()
  const groups = (Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[])
    .map((c) => ({ label: CATEGORIES[c], services: services.filter((s) => s.category === c).map((s) => ({ id: s.id, title: s.title })) }))
    .filter((g) => g.services.length)

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/handshake.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Join our growing professional network</h1>
          <p className="lead">
            We are expanding our network of professionals and service providers to facilitate statutory compliance, legal support, HR
            services and business documentation across India. We invite experienced compliance consultants, lawyers, HR professionals,
            licensing specialists and other qualified service providers to explore opportunities to collaborate with us.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Who can join?</h2>
            <ul className="area-list">{WHO.map((w) => <li key={w}>{w}</li>)}</ul>
            <h2>Why collaborate with us?</h2>
            <ul className="why why-1">
              {BENEFITS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ul>
            <h2>How to join</h2>
            <p>
              Submit your professional details, service specialisation, operating locations and contact information through the associate
              registration form. Our team will review your submission and contact you regarding suitability, verification, contractual terms
              and potential collaboration opportunities.
            </p>
            <p className="callout">
              Associate registration does not guarantee work assignments. All collaborations are subject to verification, mutual agreement and
              applicable contractual terms.
            </p>
          </div>
          <div className="card"><VendorForm groups={groups} /></div>
        </div>
      </section>
    </>
  )
}
