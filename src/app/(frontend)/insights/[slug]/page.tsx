import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { INSIGHTS_DISCLAIMER, mediaUrl, payload } from '@/lib/data'

export const revalidate = 60
type Props = { params: Promise<{ slug: string }> }

const get = async (slug: string) =>
  (await payload())
    .find({ collection: 'insights', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 1 })
    .then((r) => r.docs[0])

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = await get((await params).slug)
  return i
    ? { title: i.title, description: i.summary, openGraph: { type: 'article', images: mediaUrl(i.thumbnail) ? [mediaUrl(i.thumbnail)!] : undefined } }
    : {}
}

// Turns a YouTube watch/share/shorts URL into an embed URL; other links are shown as a plain link.
const youtubeEmbed = (url: string) => {
  const id = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
}

export default async function InsightPage({ params }: Props) {
  const i = await get((await params).slug)
  if (!i) notFound()
  const embed = i.videoUrl && youtubeEmbed(i.videoUrl)
  return (
    <article>
      <section className="page-head">
        <div className="wrap">
          <time className="eyebrow">{new Date(i.date).toLocaleDateString('en-IN', { dateStyle: 'long' })}</time>
          <h1>{i.title}</h1>
          <p className="lead">{i.summary}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          {embed ? (
            <iframe className="video" src={embed} title={i.title} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
          ) : i.videoUrl ? (
            <p><a href={i.videoUrl} target="_blank" rel="noopener noreferrer">Watch the video</a></p>
          ) : (
            mediaUrl(i.thumbnail) && <img src={mediaUrl(i.thumbnail)} alt="" className="feature-img" />
          )}
          {i.content && <RichText data={i.content} />}
          <p className="callout">{INSIGHTS_DISCLAIMER}</p>
        </div>
      </section>
    </article>
  )
}
