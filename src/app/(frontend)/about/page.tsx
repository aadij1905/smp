import type { Metadata } from 'next'
import Link from 'next/link'
import { PRESENCE, mediaUrl, payload } from '@/lib/data'
import { IndiaMap } from '@/components/IndiaMap'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'About Us',
  description: 'Skill Matrix Partners is a professional consulting and compliance services organisation helping businesses manage statutory, legal, HR and regulatory requirements.',
}

const APPROACH = [
  ['Understand', "We begin by understanding the client's business, location, industry and specific compliance requirements."],
  ['Assess', 'We identify the applicable services, documentation requirements, expected timelines and relevant dependencies.'],
  ['Connect', 'We coordinate with suitable professionals and associates based on the nature and location of the assignment.'],
  ['Execute', 'We facilitate the service through structured coordination, document management and progress tracking.'],
  ['Update', 'We aim to keep clients informed about progress, pending documents, important milestones and completion status.'],
]

export default async function About() {
  const team = await (await payload())
    .find({ collection: 'team', where: { _status: { equals: 'published' } }, limit: 50, depth: 1 })
    .then((r) => r.docs)

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/meeting.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Simplifying the complexities of business compliance</h1>
        </div>
      </section>

      <section className="section">
        <div className="wrap split middle">
          <div className="prose">
          <p className="lead">
            Skill Matrix Partners is a professional consulting and compliance services organisation committed to helping businesses manage
            their statutory, legal, human resource and regulatory requirements.
          </p>
          <p>
            We understand that running a business involves more than delivering products and services. Organisations must also navigate
            registrations, licences, labour law requirements, employment regulations, documentation, government portals and ongoing
            compliance obligations.
          </p>
          <p>
            Our objective is to simplify these responsibilities by providing coordinated professional assistance, practical solutions and
            access to relevant expertise.
          </p>
          <h2 id="what-we-do">Support at every stage of your compliance journey</h2>
          <p>
            We support businesses at different stages of their compliance journey, from initial registrations and documentation to recurring
            statutory requirements, HR support and legal assistance.
          </p>
          <p>
            Our services are designed to help startups, small and medium-sized enterprises, established businesses, contractors, industrial
            establishments and other organisations identify their requirements and access appropriate professional support.
          </p>
          </div>
          <div className="photo-frame">
            <img src="/images/hero.jpg" alt="Workers in safety gear at an industrial site" className="photo" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="section alt" id="approach">
        <div className="wrap">
          <h2>How we work</h2>
          <ol className="steps">
            {APPROACH.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section" id="mission-vision">
        <div className="wrap mv">
          <div className="card">
            <h3>Our mission</h3>
            <p>
              To simplify statutory compliance and legal processes for businesses by connecting clients with experienced professionals,
              standardising service delivery and leveraging technology to create a more transparent and efficient compliance ecosystem.
            </p>
          </div>
          <div className="card">
            <h3>Our vision</h3>
            <p>
              To build a trusted, technology-enabled, pan-India compliance ecosystem that connects businesses, professionals and service
              providers through a single, accessible platform.
            </p>
          </div>
        </div>
      </section>

      <section className="section alt" id="network">
        <div className="wrap prose">
          <h2>One coordinated ecosystem</h2>
          <p>
            Skill Matrix Partners is developing an expanding network of professional associates and service providers to facilitate
            compliance services across India.
          </p>
          <p>
            Our objective is to create a coordinated ecosystem in which clients can access relevant expertise without having to independently
            search for different service providers for every requirement.
          </p>
          <h2 id="commitment">Our commitment</h2>
          <p>
            We believe that compliance should not be viewed merely as a regulatory obligation. When managed effectively, it supports better
            governance, reduces avoidable business risks and creates a stronger foundation for growth.
          </p>
          <p>
            We are committed to building long-term professional relationships through responsible service, transparent communication and a
            practical understanding of business needs.
          </p>
          <p><strong>Our goal is simple: to make compliance easier to understand, easier to access and easier to manage.</strong></p>
        </div>
      </section>

      <section className="section" id="technology">
        <div className="wrap prose">
          <h2>Moving towards a connected compliance platform</h2>
          <p>
            Skill Matrix Partners is working towards a more connected approach to statutory compliance and business support. Our long-term
            vision is to combine professional expertise, structured workflows and technology to simplify the way clients access services and
            collaborate with service providers.
          </p>
          <p>
            We aim to develop a platform where clients can communicate their requirements, submit documents, monitor assignment progress and
            receive updates, while professional associates can collaborate through a coordinated service-delivery network.
          </p>
          <p>
            By bringing clients, professionals and administrative processes together, we aspire to make compliance services more accessible,
            organised and transparent. Our vision is to transform fragmented compliance services into a connected, technology-enabled
            ecosystem.
          </p>
        </div>
      </section>

      {team.length > 0 && (
        <section className="section alt" id="leadership">
          <div className="wrap">
            <h2>Leadership and management</h2>
            <div className="team">
              {team.map((m) => (
                <article key={m.id} className="member">
                  {mediaUrl(m.photo) ? <img src={mediaUrl(m.photo)} alt={m.name} loading="lazy" /> : <div className="avatar">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>}
                  <h3>{m.name}</h3>
                  <p className="role">{m.designation}</p>
                  {m.bio && <p>{m.bio}</p>}
                  {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section dark" id="presence">
        <div className="wrap presence-wrap">
          <div>
            <h2>An Expanding Network Across India</h2>
            <div className="presence">
              {PRESENCE.map(([region, states]) => <div key={region}><h3>{region}</h3><p>{states}</p></div>)}
            </div>
            <Link href="/contact" className="btn">Request a Consultation</Link>
          </div>
          <IndiaMap />
        </div>
      </section>
    </>
  )
}
