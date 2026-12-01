import type { Metadata } from 'next'
import Link from 'next/link'
import { payload } from '@/lib/data'

export const revalidate = 300
export const metadata: Metadata = {
  title: 'Regulatory Updates',
  description: 'Recent EPFO and ESIC circulars and notifications that may affect employers, with links to the official documents.',
}

export default async function RegulatoryUpdates() {
  const updates = await (await payload())
    .find({ collection: 'regulatory-updates', where: { status: { equals: 'relevant' } }, sort: '-date', limit: 60, depth: 1 })
    .then((r) => r.docs)
  const recent = Date.now() - 14 * 864e5

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/documents.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>Regulatory Updates</h1>
          <p className="lead">
            Recent circulars and notifications from EPFO and ESIC that may affect employers. Each links to the official document.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          {updates.length === 0 ? (
            <div className="empty">
              <h3>No updates to show yet</h3>
              <p>New circulars are checked every 15 days. In the meantime, read our <Link href="/insights">articles and insights</Link>.</p>
            </div>
          ) : (
            <div className="cards cards-3">
              {updates.map((u) => {
                const explainer = typeof u.insight === 'object' && u.insight?._status === 'published' ? u.insight : null
                return (
                  <article key={u.id} className="card update">
                    <span className="tag">
                      {u.date && new Date(u.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · {u.source.toUpperCase()}
                      {u.date && new Date(u.date).getTime() > recent && <em className="badge">Latest</em>}
                    </span>
                    <h3>{u.title}</h3>
                    <p className="update-links">
                      <a href={u.url} target="_blank" rel="noopener noreferrer" className="more">Go to source</a>
                      {explainer && <Link href={`/insights/${explainer.slug}`} className="more">Read our explainer</Link>}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
