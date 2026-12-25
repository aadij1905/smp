import type { Metadata } from 'next'
import Link from 'next/link'
import { mediaUrl, payload } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Our Clients',
  description: 'Businesses that Skill Matrix Partners supports with statutory compliance, legal and HR services.',
}

export const revalidate = 60

export default async function Clients() {
  const { docs } = await (await payload()).find({
    collection: 'clients',
    where: { _status: { equals: 'published' } },
    limit: 200,
    sort: 'order',
    depth: 1,
  })
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Our Clients</h1>
          <p className="lead">Businesses we support with their compliance, legal and HR requirements.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          {docs.length ? (
            <div className="cards cards-sm clients">
              {docs.map((c) => {
                const logo = mediaUrl(c.logo)
                const body = (
                  <>
                    {logo && <img src={logo} alt="" loading="lazy" />}
                    <h3>{c.name}</h3>
                  </>
                )
                return c.website ? (
                  <a key={c.id} href={c.website} target="_blank" rel="noopener noreferrer" className="card">{body}</a>
                ) : (
                  <div key={c.id} className="card">{body}</div>
                )
              })}
            </div>
          ) : (
            <p>Our client list will appear here soon.</p>
          )}
          <div className="cta-row"><Link href="/contact" className="btn">Work with us</Link></div>
        </div>
      </section>
    </>
  )
}
