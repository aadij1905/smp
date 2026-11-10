import type { Metadata } from 'next'
import { getServices, getSettings } from '@/lib/data'
import { EnquiryForm } from '@/components/forms'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Skill Matrix Partners for statutory registrations, labour law compliance, payroll management, legal documentation and other business compliance requirements.',
}

export default async function Contact() {
  const [s, services] = await Promise.all([getSettings(), getServices()])
  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/workplace.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Let&apos;s simplify your compliance requirements</h1>
          <p className="lead">
            Looking for assistance with statutory registrations, labour law compliance, payroll management, legal documentation or other
            business compliance requirements? Tell us about your business and requirements, and our team will help you identify the
            appropriate next steps.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div className="contact-info">
            {s.address && (
              <div>
                <h3>Head office</h3>
                <p>{s.address}</p>
                {s.mapUrl && <a href={s.mapUrl} target="_blank" rel="noopener noreferrer">View on map</a>}
              </div>
            )}
            {s.branches && <div><h3>Branch office</h3><p>{s.branches}</p></div>}
            {s.phones?.length ? (
              <div><h3>Phone</h3>{s.phones.map((p) => <p key={p.id}><a href={`tel:${p.number.replace(/[^\d+]/g, '')}`}>{p.number}</a></p>)}</div>
            ) : null}
            <div><h3>Email</h3><p><a href={`mailto:${s.email}`}>{s.email}</a></p></div>
            <div>
              <h3>For professional associates</h3>
              <p>
                Are you a compliance consultant, lawyer, HR professional or service provider interested in working with us? We welcome
                enquiries from professionals interested in contributing to our growing network.
              </p>
              <p><a href="/register-vendor">Become an associate</a></p>
            </div>
          </div>
          <div className="card" id="enquire">
            <h2>How can we help you?</h2>
            <p className="muted">Our team can review your enquiry and contact you regarding the service scope, documentation, professional fees and expected timelines.</p>
            <EnquiryForm services={services.map((x) => x.title)} source="/contact" />
          </div>
        </div>
      </section>
    </>
  )
}
