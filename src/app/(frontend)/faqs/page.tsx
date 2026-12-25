import type { Metadata } from 'next'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { payload } from '@/lib/data'

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'Answers to common questions about Skill Matrix Partners, our compliance services and how to work with us.',
}

export const revalidate = 60

const FAQS: [string, React.ReactNode][] = [
  ['Which businesses do you work with?', 'Startups, small and medium-sized enterprises, established businesses, contractors, industrial establishments and other organisations that need support with statutory, labour law, HR or legal requirements.'],
  ['Which states do you cover?', <>Our associate network currently covers 28 states and 4 union territories, listed on our <Link href="/about#presence">About page</Link>. If your location is not listed, contact us and we will tell you whether we can help.</>],
  ['How do I get started?', <>Send us your requirement through the <Link href="/contact">contact page</Link>, with your business details, location and the service you need. Our team reviews it and gets back to you about the scope, documents, fees and expected timelines.</>],
  ['How long does a registration or licence take?', 'It depends on the service, the state, how ready your documents are and how long the department takes to process the application. We give you an estimate once we have reviewed your requirement.'],
  ['How are your fees decided?', 'Fees depend on the scope of work, the number of locations and whether the service is one-time or recurring. We share a quotation after understanding your requirement.'],
  ['Can you guarantee an approval?', 'No. Approvals, registrations and licences are decided by the relevant authorities. We prepare the documentation, file the application correctly and follow up until a decision is made.'],
  ['Do you provide legal opinions or representation?', 'Services that involve legal opinions, representation or other reserved professional work are provided through appropriately qualified and authorised professionals.'],
  ['How can I join your network as an associate?', <>Register through the <Link href="/register-vendor">Partner With Us</Link> page. Our team reviews each registration and contacts you about verification and terms. Registration does not guarantee work assignments.</>],
  ['How do you handle the information I share?', <>We use it only to provide the services you request and keep access limited to the people working on it. Details are in our <Link href="/privacy">Privacy Policy</Link>.</>],
]

export default async function Faqs() {
  const docs = await (await payload()).find({ collection: 'faqs', limit: 100, sort: 'order' }).then((r) => r.docs)
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Frequently Asked Questions</h1>
          <p className="lead">Answers to the questions we are asked most often. If yours is not here, we are happy to help.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap faq">
          {docs.length
            ? docs.map((f) => (
                <details key={f.id} className="entry">
                  <summary><strong>{f.question}</strong></summary>
                  <RichText data={f.answer} />
                </details>
              ))
            : FAQS.map(([q, a]) => (
                <details key={q} className="entry">
                  <summary><strong>{q}</strong></summary>
                  <p>{a}</p>
                </details>
              ))}
          <div className="cta-row"><Link href="/contact" className="btn">Ask us a question</Link></div>
        </div>
      </section>
    </>
  )
}
