import type { Metadata } from 'next'
import Link from 'next/link'
import { payload } from '@/lib/data'
import { LIBRARY } from '@/lib/library'
import { Icon } from '@/components/Icon'

export const revalidate = 60
export const metadata: Metadata = {
  title: 'e-Library',
  description: 'State-wise reference on minimum wages, Professional Tax, Labour Welfare Fund, leave and working hours, holidays and compliance due dates.',
}

export default async function Library() {
  const p = await payload()
  const counts = await Promise.all(
    LIBRARY.map((l) => p.count({ collection: 'library-entries', where: { section: { equals: l.slug }, _status: { equals: 'published' } } }).then((r) => r.totalDocs)),
  )
  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/documents.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <h1>e-Library</h1>
          <p className="lead">
            State-wise reference on wages, statutory contributions, working conditions and due dates, maintained by our compliance team.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="tiles">
            {LIBRARY.map((l, i) => (
              <Link key={l.slug} href={`/e-library/${l.slug}`} className="tile">
                <Icon name={l.icon} size={36} />
                <div>
                  <h3>{l.title}</h3>
                  <p>{l.intro}</p>
                  {counts[i] > 0 && <span className="tag">{counts[i]} {counts[i] === 1 ? 'entry' : 'entries'}</span>}
                </div>
              </Link>
            ))}
          </div>
          <p className="callout">
            The e-Library is for general reference. Rates and rules change through state and central notifications, so please confirm the
            current position with the official notification or with our team before acting on it.
          </p>
        </div>
      </section>
    </>
  )
}
