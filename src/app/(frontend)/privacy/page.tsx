import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getSettings, payload } from '@/lib/data'

export const revalidate = 3600
export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Skill Matrix Partners collects, uses, stores, shares and protects personal and business information.',
}

export default async function Privacy() {
  const page = await (await payload()).find({ collection: 'pages', where: { slug: { equals: 'privacy' } }, limit: 1 }).then((r) => r.docs[0])
  if (page) {
    return (
      <>
        <section className="page-head"><div className="wrap"><h1>{page.title}</h1></div></section>
        <section className="section">
          <div className="wrap prose">
            {page.updated && <p className="muted">{page.updated}</p>}
            <RichText data={page.body} />
          </div>
        </section>
      </>
    )
  }
  const s = await getSettings()
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Privacy Policy</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <p className="muted">Effective date: 3 November 2026 · Last updated: 3 November 2026</p>

          <h2>1. Introduction</h2>
          <p>
            Skill Matrix Partners (&ldquo;we&rdquo;, &ldquo;our&rdquo; or &ldquo;us&rdquo;) respects your privacy and is committed to protecting the
            personal and business information you share with us. This Privacy Policy explains how we collect, use, store, process, disclose and
            protect your information when you visit our website, contact us, use our services, submit an enquiry, register as a client, or join
            our network of associates and service providers. By accessing our website or using our services, you acknowledge that you have read
            this Privacy Policy. Where consent is legally required, we will obtain it in accordance with applicable law.
          </p>

          <h2>2. Information we collect</h2>
          <p>
            We may collect personal information such as your name, telephone number, email address, designation, business address and other
            contact details when you contact us, submit an enquiry, request a quotation or register on our website. We may also collect
            business-related information, including company name, business type, registered office address, establishment details,
            employee-related information and other information necessary to provide our services.
          </p>
          <p>
            When you request statutory compliance, legal support, registration, licensing, payroll management, human resources support or
            other consultancy services, we may collect documents and information required to process your request. These may include business
            registration documents, identity and address proofs, employee records, statutory records, authorisations, financial information
            and other supporting documents relevant to the particular service. The exact information collected will depend on the nature of
            the service requested.
          </p>
          <p>
            If you register or apply to work with us as an associate, vendor, consultant or service provider, we may collect your professional
            profile, qualifications, experience, business details, service locations, contact information, payment details, tax information
            and documents required for verification or engagement.
          </p>
          <p>
            We may also collect certain technical information when you visit our website, including your IP address, browser type, device
            information, pages visited, access times and general website usage data. If you communicate with us through email, telephone,
            website forms, messaging platforms or other communication channels, we may retain relevant correspondence and information
            necessary to respond to your request and maintain our business records.
          </p>

          <h2>3. How we collect information</h2>
          <p>
            We collect information directly from you when you submit forms, contact us, request services, upload documents, make payments,
            register as an associate or communicate with our team. We may also receive information from your authorised representatives,
            business partners, associates, service providers or other parties involved in delivering the requested service. Where permitted by
            applicable law, we may obtain or verify information through relevant government portals, public records, regulatory authorities or
            other legitimate sources when such verification is necessary for the service you have requested.
          </p>

          <h2>4. Purpose of collecting and using information</h2>
          <p>
            We use the information collected to respond to enquiries, understand client requirements, prepare quotations, provide consultancy
            and compliance services, process registrations and licences, coordinate with associates and communicate updates regarding service
            progress. We may also use your information to verify documents, manage service assignments, maintain client and associate records,
            process payments, issue invoices, handle complaints, resolve disputes and comply with applicable legal and regulatory obligations.
          </p>
          <p>
            We may use contact information to send service-related communications, reminders, updates, invoices, notices and information about
            changes affecting a requested service. Where permitted by law, we may also send information about our services, business updates or
            relevant professional offerings. You may opt out of promotional communications by following the instructions provided in the
            communication or contacting us directly. However, opting out of promotional messages will not prevent us from sending essential
            service-related or legally required communications.
          </p>
          <p>
            We may also process information to maintain website functionality, prevent fraud, protect our systems, improve our services, analyse
            website performance, enforce contractual terms and protect the legitimate interests of Skill Matrix Partners, its clients and its
            associates, subject to applicable law.
          </p>

          <h2>5. Legal basis for processing</h2>
          <p>
            We process personal information in accordance with applicable laws. Depending on the circumstances, we may process information based
            on your consent, your request for services, the performance of a contract or steps required before entering into a contract,
            compliance with legal obligations, or another lawful basis available under applicable law. Where consent is relied upon, you may
            withdraw it subject to legal requirements and any consequences that withdrawal may have for our ability to provide the requested
            services.
          </p>

          <h2>6. Sharing and disclosure of information</h2>
          <p>
            We do not sell personal information to third parties. However, we may share relevant information with authorised associates,
            consultants, vendors, professional advisers, technology providers, payment service providers and other service partners where such
            sharing is reasonably necessary to deliver the services requested by you. For example, information may need to be shared with an
            authorised associate who is responsible for processing a registration or obtaining a licence on your behalf.
          </p>
          <p>
            We may also disclose information to government departments, statutory authorities, regulatory bodies, courts, law enforcement
            agencies or other authorised entities when required by applicable law, a lawful request or a legal proceeding. Information may be
            shared with auditors, accountants, lawyers or other professional advisers where necessary for legitimate business, compliance or
            dispute-resolution purposes. In the event of a merger, restructuring, sale or transfer of business assets, information may be
            transferred to the relevant successor or acquiring entity, subject to appropriate safeguards and applicable law.
          </p>
          <p>
            We take reasonable steps to ensure that parties receiving information from us are authorised to access it and are required to
            protect it appropriately. Information will be shared only to the extent reasonably necessary for the relevant purpose or as
            otherwise permitted or required by law.
          </p>

          <h2>7. Confidentiality of client and associate information</h2>
          <p>
            We understand that statutory compliance, legal consultancy, licensing, payroll and human resources services may involve
            confidential business information and sensitive commercial documents. We take reasonable measures to restrict access to such
            information to authorised personnel and associates who need it to perform their assigned responsibilities. Our associates and
            service providers may be subject to contractual confidentiality obligations, service agreements, non-disclosure provisions or other
            applicable terms.
          </p>
          <p>
            Clients and associates should ensure that they have the necessary authority to provide information and documents to us. We are not
            responsible for information submitted without the required authorisation or for disclosures made independently by third parties
            outside our reasonable control.
          </p>

          <h2>8. Storage and retention of information</h2>
          <p>
            We retain personal and business information for as long as reasonably necessary to fulfil the purpose for which it was collected,
            deliver the requested services, maintain business and financial records, meet statutory or regulatory requirements, resolve
            disputes and enforce agreements. The applicable retention period may vary depending on the nature of the information, the service
            provided and the legal requirements governing the relevant records.
          </p>
          <p>
            When information is no longer required for a legitimate purpose and no legal obligation requires its continued retention, we will
            take reasonable steps to delete it, securely dispose of it or anonymise it, as appropriate. Certain records may need to be retained
            for longer periods where required by law or necessary for the establishment, exercise or defence of legal claims.
          </p>

          <h2>9. Data security</h2>
          <p>
            We take reasonable technical and organisational measures to protect the information entrusted to us against unauthorised access,
            misuse, alteration, disclosure, loss or destruction. Depending on the systems and services in use, these measures may include access
            restrictions, secure document handling, authentication controls, backups, encryption where appropriate and periodic review of
            security practices.
          </p>
          <p>
            Although we take reasonable precautions to safeguard information, no website, electronic transmission or data-storage system can be
            guaranteed to be completely secure. Therefore, we cannot guarantee absolute security of information transmitted or stored
            electronically. Users should take appropriate precautions when sharing documents and should avoid sending passwords, authentication
            codes or unrelated confidential information through unsecured channels.
          </p>

          <h2>10. Cookies and website technologies</h2>
          <p>
            Our website may use cookies and similar technologies to support essential website functions, remember user preferences, improve
            website performance, understand visitor activity and enhance the user experience. The types of cookies used will depend on the
            website features and analytics tools implemented. Where required by applicable law, we will provide appropriate information and
            obtain consent before using non-essential cookies or similar technologies.
          </p>
          <p>
            At present we use only essential cookies: when you verify your email for downloads, we set one signed cookie
            (<code>amz_verified</code>) that remembers the verification for 30 days, and staff who log in to the admin panel get a session
            cookie. You may be able to control or disable cookies through your browser settings. However, disabling certain cookies may affect
            the functionality or availability of some website features.
          </p>

          <h2>11. Third-party websites and services</h2>
          <p>
            Our website may contain links to third-party websites, government portals, payment gateways or external service platforms for your
            convenience or to facilitate service delivery. These external websites operate under their own privacy policies and terms. We do
            not control the privacy practices, security or content of third-party websites and are not responsible for their independent
            handling of your information. We encourage users to review the privacy policies of any third-party website or service they access.
          </p>

          <h2>12. Cross-border processing</h2>
          <p>
            Where our website, technology providers, cloud-storage services or other service partners process or store information outside
            India, such processing will be subject to applicable legal requirements and any relevant safeguards. We will take reasonable steps to
            ensure that information is handled appropriately and that any applicable restrictions on cross-border transfers are observed.
          </p>

          <h2>13. Your rights and choices</h2>
          <p>
            Subject to applicable law, you may have the right to request access to certain personal information, seek correction of inaccurate
            or incomplete information, request deletion of information where legally permissible, withdraw consent where processing is based on
            consent, or raise a complaint regarding the handling of your information. You may also request clarification about how your
            information is being used or shared.
          </p>
          <p>
            To exercise an applicable right, please contact us using the contact details provided in this Privacy Policy. We may need to verify
            your identity or authority before acting on a request. Certain information may need to be retained where required by law, necessary
            to provide a requested service or otherwise permitted under applicable law. We will handle requests in accordance with the
            applicable legal requirements and prescribed timelines.
          </p>

          <h2>14. Children&apos;s privacy</h2>
          <p>
            Our website and professional services are intended primarily for businesses, organisations, working professionals, associates and
            individuals seeking consultancy or compliance-related services. We do not knowingly collect personal information from children
            except where permitted by applicable law and where such collection is necessary for a legitimate and lawful purpose. If we become
            aware that personal information has been collected in a manner that violates applicable law, we will take appropriate steps to
            address the matter.
          </p>

          <h2>15. Marketing and communication preferences</h2>
          <p>
            We may contact you regarding your enquiries, ongoing services, statutory deadlines, document requirements, payment status, service
            updates and other relevant business matters. Where permitted by applicable law, we may also share information about our services,
            updates and professional offerings. If you no longer wish to receive promotional communications, you may request that we stop
            sending them by contacting us or using the unsubscribe option, where available. We may continue to send essential communications
            relating to an existing service, contractual obligations, security or legal requirements.
          </p>

          <h2>16. Data breaches and security incidents</h2>
          <p>
            If we become aware of a personal data breach affecting information under our control, we will assess the incident and take
            reasonable steps to contain, investigate and mitigate its effects. Where notification to affected individuals or a competent
            authority is required by applicable law, we will provide such notification in accordance with the relevant legal requirements and
            timelines.
          </p>

          <h2>17. Changes to this Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in our services, website functionality, business practices,
            technology or applicable laws. The updated version will be published on our website with a revised &ldquo;Last updated&rdquo; date.
            Where required by law, we will provide additional notice or seek consent for material changes. We encourage users to review this
            page periodically to remain informed about our privacy practices. Please also read our <Link href="/terms">Terms of Use</Link>.
          </p>

          <h2>18. Contact information and grievance redressal</h2>
          <p>
            If you have any questions, concerns, requests or complaints regarding this Privacy Policy or the handling of your personal
            information, you may contact us using the details below.
          </p>
          <p>
            Skill Matrix Partners
            <br />
            Email: <a href={`mailto:${s.email}`}>{s.email}</a>
            {s.phones?.map((p) => <React.Fragment key={p.id}><br />Phone: <a href={`tel:${p.number.replace(/[^\d+]/g, '')}`}>{p.number}</a></React.Fragment>)}
            {s.address && <><br />Address: {s.address}</>}
          </p>
          <p>We will review privacy-related requests and complaints and respond in accordance with applicable law.</p>

          <h2>19. Governing law</h2>
          <p>
            This Privacy Policy shall be interpreted in accordance with the applicable laws of India. Any disputes relating to this Privacy
            Policy will be handled by the competent courts or authorities in accordance with applicable law and any valid contractual terms.
          </p>

          <h2>20. Final statement</h2>
          <p>
            Skill Matrix Partners is committed to handling personal and business information responsibly and transparently. We aim to collect
            only the information reasonably necessary for our services, use it for legitimate and disclosed purposes, restrict access where
            appropriate and apply reasonable safeguards to protect it. By using our website or services, you acknowledge this Privacy Policy,
            subject to any consent or other requirements imposed by applicable law.
          </p>
        </div>
      </section>
    </>
  )
}
