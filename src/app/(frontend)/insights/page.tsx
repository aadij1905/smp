import type { Metadata } from 'next'
import Link from 'next/link'
import { INSIGHTS_DISCLAIMER, mediaUrl, payload } from '@/lib/data'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'Insights',
  description: 'Practical articles, compliance explainers, regulatory updates and educational resources on labour law, registrations, HR, POSH and industrial compliance.',
}

const TOPICS = [
  ['Labour Law Updates', 'Understand employment-related requirements, statutory obligations and important developments in labour compliance.'],
  ['Business Registrations and Licences', 'Learn about registrations, licences and regulatory procedures that may apply to your business.'],
  ['HR and Payroll', 'Explore payroll processes, employee documentation, salary structures and HR compliance practices.'],
  ['POSH and Workplace Compliance', 'Learn about workplace prevention policies, employee awareness, Internal Committees and applicable statutory responsibilities.'],
  ['Industrial and Environmental Compliance', 'Explore relevant information about factory licensing, pollution control permissions and industrial compliance procedures.'],
  ['Legal Awareness', 'Read practical explainers about agreements, trusts, commercial documentation and business-related legal processes.'],
  ['Compliance Checklists', 'Access structured checklists to help organise documents, monitor important dates and prepare for compliance reviews.'],
]

export default async function Insights() {
  const docs = await (await payload())
    .find({ collection: 'insights', where: { _status: { equals: 'published' } }, limit: 100, depth: 1 })
    .then((r) => r.docs)
  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/documents.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Knowledge that helps businesses stay prepared</h1>
          <p className="lead">
            Business regulations and compliance requirements can be complex and may change over time. Explore practical articles, compliance
            explainers, regulatory updates and educational resources to help you make informed decisions about your business obligations.
          </p>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <h2>Stay informed. Stay prepared.</h2>
          <ul className="why">
            {TOPICS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Latest articles</h2>
          {docs.length === 0 && <p>New articles and videos are coming soon.</p>}
          <div className="cards cards-3">
            {docs.map((i) => (
              <Link key={i.id} href={`/insights/${i.slug}`} className="card">
                {mediaUrl(i.thumbnail) && <img src={mediaUrl(i.thumbnail)} alt="" loading="lazy" />}
                <time className="tag">{new Date(i.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}{i.videoUrl && ' · Video'}</time>
                <h3>{i.title}</h3>
                <p>{i.summary}</p>
                <span className="more">Read more</span>
              </Link>
            ))}
          </div>
          <p className="callout">{INSIGHTS_DISCLAIMER}</p>
        </div>
      </section>
    </>
  )
}
