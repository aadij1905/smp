import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="page-head">
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="lead">The page you're looking for doesn't exist.</p>
        <Link href="/" className="btn">Back to home</Link>
      </div>
    </section>
  )
}
