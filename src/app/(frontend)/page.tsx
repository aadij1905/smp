import Link from 'next/link'
import { PRESENCE, mediaUrl, payload } from '@/lib/data'
import { Icon, type IconName } from '@/components/Icon'
import { IndiaMap } from '@/components/IndiaMap'
import { ServiceCarousel } from '@/components/ServiceCarousel'
import { HeroSlides } from '@/components/HeroSlides'

export const revalidate = 60

const WHY = [
  ['Pan-India reach', 'An expanding network of professionals serving businesses across multiple states.'],
  ['Expert assistance', 'Experienced professionals for statutory, legal and HR requirements.'],
  ['Simplified processes', 'Structured workflows that make compliance easier to manage.'],
  ['Transparent approach', 'Clear communication, defined service requirements and regular updates.'],
]

const HIGHLIGHTS: [IconName, string, string][] = [
  ['registration', 'Registrations and Licensing', 'Shops and Establishments, trade, labour and factory licences.'],
  ['labour', 'Labour Law Compliance', 'EPF, ESI, contract labour, BOCW, audits and inspections.'],
  ['payroll', 'HR and Payroll', 'Payroll processing, employee records and HR policies.'],
  ['legal', 'Legal and POSH', 'Agreements, legal documentation and POSH compliance.'],
]

const CHALLENGES = [
  'Central and state requirements that change over time',
  'Multiple registrations across departments and government portals',
  'Limited in-house expertise in labour law, HR and legal matters',
  'Coordinating different service providers across locations',
]

const SOLUTIONS = [
  'We identify the requirements that apply to your business',
  'Document checklists, application support and progress tracking',
  'Access to experienced compliance, HR and legal professionals',
  'A single point of coordination through our network across India',
]

const DEFAULT_HERO = ['/images/hero.jpg', '/images/industrial.jpg', '/images/meeting.jpg', '/images/handshake.jpg']

export default async function Home() {
  const p = await payload()
  const [insights, updates, home] = await Promise.all([
    p.find({ collection: 'insights', where: { _status: { equals: 'published' } }, limit: 3, depth: 1 }).then((r) => r.docs),
    p.find({ collection: 'regulatory-updates', where: { status: { equals: 'relevant' } }, sort: '-date', limit: 4 }).then((r) => r.docs),
    p.findGlobal({ slug: 'homepage', depth: 1 }),
  ])
  const heroImages = (home.heroImages ?? []).map((h) => mediaUrl(h.image)).filter((u): u is string => Boolean(u))
  if (!heroImages.length) heroImages.push(...DEFAULT_HERO)

  return (
    <>
      <section className="hero">
        <HeroSlides images={heroImages} />
        <div className="wrap">
          <h1>Simplifying Compliance. <em>Strengthening Businesses.</em> Connecting India.</h1>
          <p className="lead">
            Your partner for statutory compliance, legal support and business solutions. We help businesses manage registrations, labour
            law, payroll and legal requirements across India.
          </p>
          <div className="cta-row">
            <Link href="/services" className="btn btn-accent">Explore Our Services</Link>
            <Link href="/contact" className="btn btn-light">Request a Consultation</Link>
          </div>
        </div>
      </section>

      <section className="hero-panel" aria-label="What we cover">
        <div className="wrap">
          {HIGHLIGHTS.map(([icon, t, d]) => (
            <div key={t}>
              <span className="icon"><Icon name={icon} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap split middle">
          <div className="photo-frame">
            <img src="/images/meeting.jpg" alt="A compliance team in a meeting" className="photo" loading="lazy" />
          </div>
          <div>
            <h2>Why Skill Matrix Partners</h2>
            <p>
              From registrations and licensing to ongoing statutory compliance, payroll and legal documentation, we connect businesses with
              the right expertise. You spend less time on paperwork and more time on the business.
            </p>
            <ul className="why">
              {WHY.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ul>
            <div className="cta-row">
              <Link href="/about" className="btn">More about us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="center">
            <h2>End-to-end Compliance Services</h2>
            <p className="lead">
              Registrations, labour law, HR and payroll, legal documentation, POSH and industrial compliance for businesses of every size.
            </p>
          </div>
          <ServiceCarousel />
        </div>
      </section>

      {updates.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2>Latest regulatory updates</h2>
              <Link href="/regulatory-updates" className="more">View all updates</Link>
            </div>
            <div className="cards cards-4">
              {updates.map((u) => (
                <a key={u.id} href={u.url} target="_blank" rel="noopener noreferrer" className="card update">
                  <span className="tag">{u.source.toUpperCase()}{u.date && ` · ${new Date(u.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`}</span>
                  <h3>{u.title}</h3>
                  <span className="more">Go to source</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`section${updates.length ? ' alt' : ''}`}>
        <div className="wrap">
          <div className="center">
            <h2>Compliance Challenges, Simplified</h2>
            <p className="lead">Running a business involves far more than products and services. We look after the compliance work around it.</p>
          </div>
          <div className="compare">
            <div>
              <h3>Common challenges</h3>
              <ul>{CHALLENGES.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div>
              <h3>How we help</h3>
              <ul>{SOLUTIONS.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap presence-wrap">
          <div>
            <h2>Our Presence Across India</h2>
            <p>Our associate network covers 20 states, and continues to grow.</p>
            <div className="presence">
              {PRESENCE.map(([region, states]) => <div key={region}><h3>{region}</h3><p>{states}</p></div>)}
            </div>
            <Link href="/contact" className="btn">Talk to our team</Link>
          </div>
          <IndiaMap />
        </div>
      </section>

      {insights.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2>Articles and Insights</h2>
              <Link href="/insights" className="more">Browse all articles</Link>
            </div>
            <div className="cards cards-3">
              {insights.map((i) => (
                <Link key={i.id} href={`/insights/${i.slug}`} className="card">
                  {mediaUrl(i.thumbnail) && <img src={mediaUrl(i.thumbnail)} alt="" loading="lazy" />}
                  <time className="tag">{new Date(i.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</time>
                  <h3>{i.title}</h3>
                  <p>{i.summary}</p>
                  <span className="more">Read more</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="cta-band" style={{ '--bg': 'url(/images/handshake.jpg)' } as React.CSSProperties}>
        <div className="wrap cta-split">
          <div>
            <h2>Get Started Today</h2>
            <p>Tell us about your business and requirements. Our team will review them and suggest the next steps.</p>
          </div>
          <div className="cta-row">
            <Link href="/contact" className="btn btn-accent">Request a Service</Link>
            <Link href="/register-vendor" className="btn btn-light">Become an Associate</Link>
          </div>
        </div>
      </section>
    </>
  )
}
