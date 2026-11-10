import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { payload } from '@/lib/data'
import { LIBRARY, STATES } from '@/lib/library'

export const revalidate = 60
type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ state?: string }> }

const sectionOf = (slug: string) => LIBRARY.find((l) => l.slug === slug)

export function generateStaticParams() {
  return LIBRARY.map((l) => ({ section: l.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = sectionOf((await params).section)
  return s ? { title: `${s.title} | e-Library`, description: s.intro } : {}
}

export default async function LibrarySection({ params, searchParams }: Props) {
  const s = sectionOf((await params).section)
  if (!s) notFound()
  const { state } = await searchParams
  const filter = state && (STATES as readonly string[]).includes(state) ? state : undefined

  const entries = await (await payload())
    .find({
      collection: 'library-entries',
      where: { section: { equals: s.slug }, _status: { equals: 'published' }, ...(filter ? { state: { equals: filter } } : {}) },
      sort: ['state', '-effectiveFrom'],
      limit: 200,
      depth: 1,
    })
    .then((r) => r.docs)

  return (
    <>
      <section className="page-head" style={{ '--bg': 'url(/images/documents.jpg)' } as React.CSSProperties}>
        <div className="wrap">
          <p className="crumbs"><Link href="/e-library">e-Library</Link> / {s.title}</p>
          <h1>{s.title}</h1>
          <p className="lead">{s.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <form className="filter" method="get">
            <label>
              State
              <select name="state" defaultValue={filter ?? ''}>
                <option value="">All states</option>
                {STATES.map((st) => <option key={st}>{st}</option>)}
              </select>
            </label>
            <button className="btn btn-sm">Show</button>
          </form>

          {entries.length === 0 ? (
            <div className="empty">
              <h3>{filter ? `No ${s.title.toLowerCase()} entries for ${filter} yet` : `${s.title} information is being compiled`}</h3>
              <p>For the current position in your state, our team can help.</p>
              <Link href="/contact" className="btn">Contact us</Link>
            </div>
          ) : (
            <div className="entries">
              {entries.map((e) => (
                <details key={e.id} className="entry">
                  <summary>
                    <span className="tag">{e.state}{e.effectiveFrom && ` · effective ${new Date(e.effectiveFrom).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`}</span>
                    <strong>{e.title}</strong>
                    <span>{e.summary}</span>
                  </summary>
                  <div className="prose">
                    {e.details && <RichText data={e.details} />}
                    <p className="entry-links">
                      {e.sourceUrl && <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer">Official notification</a>}
                      {typeof e.download === 'object' && e.download?.url && <a href={e.download.url} download>Download</a>}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          )}
          <p className="callout">
            For general reference only. Confirm the current position with the official notification or with our team before acting on it.
          </p>
        </div>
      </section>
    </>
  )
}
