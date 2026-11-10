// Loads the content from the company presentation. Run: npm run seed (safe to re-run; skips existing slugs).
import { getPayload } from 'payload'
import config from '@payload-config'
import path from 'path'

const para = (text: string) => ({
  type: 'paragraph', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, textFormat: 0, textStyle: '',
  children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
})
const rich = (...ps: string[]) => ({
  root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children: ps.map(para) },
})

const REG: [string, string, string, string][] = [
  ['Shop & Establishment Registration', 'S&E', 'shop-establishment', 'Registration and renewal under the state Shops & Establishments Act, plus ongoing registers, returns and amendments.'],
  ['Professional Tax', 'PT', 'professional-tax', 'PT registration and enrolment, monthly/annual deductions, returns and payments as per state rules.'],
  ['Contract Labour Regulation & Abolition', 'CLRA', 'clra', 'Principal employer registration and contractor licences under the CLRA Act, with registers and returns.'],
  ['PF & ESI', 'PF & ESI', 'pf-esi', 'EPFO and ESIC registration, monthly challans, returns, member management and inspection support.'],
  ['Labour Welfare Fund', 'LWF', 'labour-welfare-fund', 'LWF registration, contribution computation and timely periodic filings across states.'],
  ['Inter-State Migrant Workmen', 'ISMW', 'ismw', 'Registration and licensing for establishments and contractors employing inter-state migrant workmen.'],
  ['Building & Other Construction Workers', 'BOCW', 'bocw', 'BOCW establishment registration, cess compliance and worker welfare documentation.'],
  ['Consent to Establish / Operate', 'CtE / CtO', 'cte-cto', 'Pollution control board Consent to Establish and Consent to Operate applications and renewals.'],
  ['Fire NOC', 'Fire NOC', 'fire-noc', 'Fire safety NOC applications, documentation and liaison with the fire department through inspection.'],
  ['Trade License', 'Trade', 'trade-license', 'Municipal trade licence applications and renewals for commercial premises.'],
  ['Factory License', 'Factory', 'factory-license', 'Factory licence, approval of building plan and stability certificate under the Factories Act.'],
  ['DG NOC', 'DG NOC', 'dg-noc', 'No-objection certificates for diesel generator sets from the relevant authorities.'],
  ['FSSAI Registration & License', 'FSSAI', 'fssai', 'FSSAI basic registration, state and central food licences, renewals and modifications.'],
  ['Health License', 'Health', 'health-license', 'Health trade licences for food, hospitality and related establishments from municipal health departments.'],
  ['POSH Compliance', 'POSH', 'posh', 'Internal Committee constitution, policy drafting, training and annual reporting under the POSH Act.'],
  ['POCSO Act Compliance', 'POCSO', 'pocso', 'Policies, awareness and reporting frameworks for institutions under the POCSO Act.'],
]

async function run() {
  const payload = await getPayload({ config })
  const exists = async (slug: string) =>
    (await payload.find({ collection: 'services', where: { slug: { equals: slug } }, limit: 1, draft: true })).totalDocs > 0
  const image = async (file: string, alt: string) =>
    (await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), 'seed', file) })).id

  const PRACTICE = [
    {
      title: 'Managed Contractor Compliance', slug: 'managed-services', category: 'managed' as const, img: 'managed.png',
      summary: 'Structured contractor management covering onboarding, documentation, statutory registrations and ongoing compliance monitoring.',
      body: rich(
        'Effective contractor management is essential for ensuring compliance, operational efficiency and risk mitigation in any organisation. At Skill Matrix Partners, we provide structured contractor management solutions that cover onboarding, documentation, statutory registrations and ongoing compliance monitoring.',
        'We assist in managing labour law obligations, verifying contractor credentials and maintaining accurate records to avoid legal complications and penalties. Our approach ensures transparency, accountability and adherence to applicable regulations while supporting smooth coordination between principal employers and contractors.',
        'By streamlining processes and ensuring timely compliance, we help organisations maintain control over contractor operations and focus on their core business activities.',
      ),
    },
    {
      title: 'Compliance Audit Services', slug: 'audit-services', category: 'audit' as const, img: 'audit.png',
      summary: 'Detailed reviews of statutory records, labour law compliance, payroll and documentation to find gaps before they become penalties.',
      body: rich(
        'Our audit services are designed to ensure complete compliance, accuracy and transparency in your business operations. We conduct detailed reviews of statutory records, labour law compliances, payroll processes and documentation to identify gaps, risks and non-compliance areas.',
        'Our team provides practical insights and corrective action plans to help organisations strengthen their internal systems and avoid penalties. With a systematic and objective approach, we ensure that all regulatory requirements are met efficiently.',
        'Our audits not only ensure legal adherence but also improve operational efficiency, giving businesses confidence and control over their compliance framework.',
      ),
    },
    {
      title: 'Legal Services', slug: 'legal-services', category: 'legal' as const, img: 'legal.png',
      summary: 'Legal documentation, agreement drafting and vetting, compliance advisory and regulatory support for businesses.',
      body: rich(
        'Our legal services are focused on providing practical, reliable and business-oriented solutions to address diverse legal requirements. We assist clients with legal documentation, agreement drafting and vetting, compliance advisory and regulatory support across various domains.',
        'Our approach emphasises clarity, risk mitigation and alignment with applicable laws to safeguard business interests. We work closely with clients to understand their operations and provide tailored legal guidance that supports informed decision-making.',
        'By ensuring accuracy, timeliness and confidentiality, we help organisations navigate legal complexities effectively while minimising potential disputes or liabilities.',
      ),
    },
  ]

  for (const [i, p] of PRACTICE.entries()) {
    if (await exists(p.slug)) continue
    const { img, ...data } = p
    await payload.create({ collection: 'services', data: { ...data, image: await image(img, p.title), order: i, _status: 'published' } })
  }
  for (const [i, [title, shortName, slug, summary]] of REG.entries()) {
    if (await exists(slug)) continue
    await payload.create({
      collection: 'services',
      data: { title, shortName, slug, summary, category: 'registrations', order: 10 + i, _status: 'published',
        body: rich(summary, 'Skill Matrix Partners handles the end-to-end process: eligibility check, document preparation, online filing on the government portal, liaison with the department and tracking renewals so you never miss a deadline.') },
    })
  }

  const PARTNERS = ['Vibhor Sandal', 'Achal Singhal', 'Uday Baruha']
  for (const [i, name] of PARTNERS.entries()) {
    if ((await payload.find({ collection: 'team', where: { name: { equals: name } }, limit: 1, draft: true })).totalDocs) continue
    await payload.create({ collection: 'team', data: { name, designation: 'Partner', order: i, _status: 'published' } })
  }

  // Only fill contact settings on a fresh install; never overwrite edits made in the admin.
  if (!(await payload.findGlobal({ slug: 'settings' })).address) await payload.updateGlobal({
    slug: 'settings',
    data: {
      email: 'sales@amitozconsultants.com',
      phones: [{ number: '+91 92176 90608' }, { number: '+91 96509 86226' }],
      address: 'No. 9B, Sector 26, Dwarka, New Delhi 110077',
      branches: 'Gurugram',
      mapUrl: 'https://maps.google.com/?q=Sector+26+Dwarka+New+Delhi+110077',
      whatsapp: '919217690608',
    },
  })
  payload.logger.info('Seed complete')
}

// Top-level await: `payload run` exits once the module finishes evaluating.
await run()
