import type { Metadata } from 'next'
import Link from 'next/link'
import { getPresence, mediaUrl, payload } from '@/lib/data'
import { ABOUT, withDefaults } from '@/lib/defaults'
import { IndiaMap } from '@/components/IndiaMap'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'About Us',
  description: 'Skill Matrix Partners is a professional consulting and compliance services organisation helping businesses manage statutory, legal, HR and regulatory requirements.',
}

export default async function About() {
  const p = await payload()
  const [team, doc, PRESENCE] = await Promise.all([
    p.find({ collection: 'team', where: { _status: { equals: 'published' } }, limit: 50, depth: 1 }).then((r) => r.docs),
    p.findGlobal({ slug: 'about' }),
    getPresence(),
  ])
  const a = withDefaults(ABOUT, doc)
  const P = ({ items }: { items: { text: string }[] }) => <>{items.map((x) => <p key={x.text}>{x.text}</p>)}</>

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/meeting.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>{a.heroTitle}</h1>
        </div>
      </section>

      <section className="section">
        <div className="wrap split middle">
          <div className="prose">
          <p className="lead">{a.introLead}</p>
          <P items={a.introParagraphs} />
          <h2 id="what-we-do">{a.whatWeDoTitle}</h2>
          <P items={a.whatWeDoParagraphs} />
          </div>
          <div className="photo-frame">
            <img src="/images/hero.jpg" alt="Workers in safety gear at an industrial site" className="photo" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="section alt" id="approach">
        <div className="wrap">
          <h2>{a.approachTitle}</h2>
          <ol className="steps">
            {a.approach.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section" id="mission-vision">
        <div className="wrap mv">
          <div className="card">
            <h3>Our mission</h3>
            <p>{a.mission}</p>
          </div>
          <div className="card">
            <h3>Our vision</h3>
            <p>{a.vision}</p>
          </div>
        </div>
      </section>

      <section className="section alt" id="network">
        <div className="wrap prose">
          <h2>{a.networkTitle}</h2>
          <P items={a.networkParagraphs} />
          <h2 id="commitment">{a.commitmentTitle}</h2>
          <P items={a.commitmentParagraphs} />
          <p><strong>{a.commitmentGoal}</strong></p>
        </div>
      </section>

      <section className="section" id="technology">
        <div className="wrap prose">
          <h2>{a.technologyTitle}</h2>
          <P items={a.technologyParagraphs} />
        </div>
      </section>

      {team.length > 0 && (
        <section className="section alt" id="leadership">
          <div className="wrap">
            <h2>{a.leadershipTitle}</h2>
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
            <h2>{a.presenceTitle}</h2>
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
