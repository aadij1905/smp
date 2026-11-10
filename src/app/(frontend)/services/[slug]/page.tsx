import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { CATEGORIES, getServices, mediaUrl } from '@/lib/data'

export const revalidate = 60
type Props = { params: Promise<{ slug: string }> }

const bySlug = async (slug: string) => (await getServices()).find((s) => s.slug === slug)

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await bySlug((await params).slug)
  return s ? { title: s.title, description: s.summary, alternates: { canonical: `/services/${s.slug}` } } : {}
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const services = await getServices()
  const s = services.find((x) => x.slug === slug)
  if (!s) notFound()
  const related = services.filter((x) => x.category === s.category && x.id !== s.id).slice(0, 6)

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow"><Link href={`/services#${s.category}`}>{CATEGORIES[s.category]}</Link></p>
          <h1>{s.title}{s.shortName && s.shortName !== s.title && <small> ({s.shortName})</small>}</h1>
          <p className="lead">{s.summary}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div className="prose">
            {mediaUrl(s.image) && <img src={mediaUrl(s.image)} alt="" className="feature-img" />}
            {s.body && <RichText data={s.body} />}
            {related.length > 0 && (
              <>
                <h3>Related services</h3>
                <ul>{related.map((r) => <li key={r.id}><Link href={`/services/${r.slug}`}>{r.title}</Link></li>)}</ul>
              </>
            )}
          </div>
          <aside className="card sticky">
            <h3>Need help with {s.shortName || s.title}?</h3>
            <p>Share your requirement and our team will explain the documents, timelines and fees involved.</p>
            <Link href="/contact" className="btn">Contact us</Link>
          </aside>
        </div>
      </section>
    </>
  )
}
