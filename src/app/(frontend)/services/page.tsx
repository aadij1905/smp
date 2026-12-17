import type { Metadata } from 'next'
import Link from 'next/link'
import { getServiceAreas } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Statutory registration and licensing, labour law compliance, HR and payroll, legal documentation, POSH and environmental and industrial compliance across India.',
}

export const revalidate = 60

export default async function Services() {
  const SERVICE_AREAS = await getServiceAreas()
  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/factory.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Compliance, legal, HR and registration services</h1>
          <p className="lead">Find the service you need by category. Every requirement depends on your establishment, location and business activities.</p>
          <ul className="chips">
            {SERVICE_AREAS.map((a) => <li key={a.id}><a href={`#${a.id}`}>{a.title}</a></li>)}
          </ul>
        </div>
      </section>
      {SERVICE_AREAS.map((a, i) => (
        <section key={a.id} id={a.id} className={`section${i % 2 ? ' alt' : ''}`}>
          <div className="wrap area">
            <img src={a.image} alt="" loading="lazy" />
            <div>
              <h2>{a.title}</h2>
              <p className="lead">{a.intro}</p>
              <ul className="area-list">{a.items.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="area-note">{a.note}</p>
              <Link href="/contact" className="more">Discuss your requirement with us</Link>
            </div>
          </div>
        </section>
      ))}
      <section className="section">
        <div className="wrap">
          <p className="callout">
            <strong>Important:</strong> The availability and applicability of each registration, licence or clearance depend on the relevant
            laws, establishment, location and business activities. We do not promise approvals or exemptions; outcomes remain subject to the
            relevant authorities.
          </p>
        </div>
      </section>
    </>
  )
}
