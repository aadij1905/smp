import Link from 'next/link'
import { getPresence, getServiceAreas, mediaUrl, payload } from '@/lib/data'
import { HOME, withDefaults } from '@/lib/defaults'
import { Icon, type IconName } from '@/components/Icon'
import { IndiaMap } from '@/components/IndiaMap'
import { ServiceCarousel } from '@/components/ServiceCarousel'
import { HeroSlides } from '@/components/HeroSlides'

export const revalidate = 60

const DEFAULT_HERO = ['/images/hero.jpg', '/images/industrial.jpg', '/images/meeting.jpg', '/images/handshake.jpg']

export default async function Home() {
  const p = await payload()
  const [areas, PRESENCE] = await Promise.all([getServiceAreas(), getPresence()])
  const [insights, updates, home] = await Promise.all([
    p.find({ collection: 'insights', where: { _status: { equals: 'published' } }, limit: 3, depth: 1 }).then((r) => r.docs),
    p.find({ collection: 'regulatory-updates', where: { status: { equals: 'relevant' } }, sort: '-date', limit: 4 }).then((r) => r.docs),
    p.findGlobal({ slug: 'homepage', depth: 1 }),
  ])
  const h = withDefaults(HOME, home)
  const heroImages = (home.heroImages ?? []).map((h) => mediaUrl(h.image)).filter((u): u is string => Boolean(u))
  if (!heroImages.length) heroImages.push(...DEFAULT_HERO)

  return (
    <>
      <section className="hero">
        <HeroSlides images={heroImages} />
        <div className="wrap">
          <h1>{h.headlineStart} <em>{h.headlineEmphasis}</em> {h.headlineEnd}</h1>
          <p className="lead">{h.lead}</p>
          <div className="cta-row">
            <Link href="/services" className="btn btn-accent">Explore Our Services</Link>
            <Link href="/contact" className="btn btn-light">Request a Consultation</Link>
          </div>
        </div>
      </section>

      <section className="hero-panel" aria-label="What we cover">
        <div className="wrap">
          {h.highlights.map((x) => (
            <div key={x.title}>
              <span className="icon"><Icon name={x.icon as IconName} /></span>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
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
            <h2>{h.whyTitle}</h2>
            <p>{h.whyText}</p>
            <ul className="why">
              {h.whyPoints.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}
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
            <h2>{h.servicesTitle}</h2>
            <p className="lead">{h.servicesLead}</p>
          </div>
          <ServiceCarousel areas={areas} />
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
            <h2>{h.challengesTitle}</h2>
            <p className="lead">{h.challengesLead}</p>
          </div>
          <div className="compare">
            <div>
              <h3>Common challenges</h3>
              <ul>{h.challenges.map((c) => <li key={c.text}>{c.text}</li>)}</ul>
            </div>
            <div>
              <h3>How we help</h3>
              <ul>{h.solutions.map((c) => <li key={c.text}>{c.text}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap presence-wrap">
          <div>
            <h2>{h.presenceTitle}</h2>
            <p>{h.presenceText}</p>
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
            <h2>{h.ctaTitle}</h2>
            <p>{h.ctaText}</p>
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
