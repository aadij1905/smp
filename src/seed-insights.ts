// Starter Insight articles from the website content draft. Run: npm run seed:insights (safe to re-run; skips existing slugs).
// They are created as drafts: review them in the admin (Website → Vlogs & Insights) and publish.
import { getPayload } from 'payload'
import path from 'path'
import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

const ARTICLES: { title: string; slug: string; summary: string; daysAgo: number; image: string; markdown: string }[] = [
  {
    title: 'Why Statutory Compliance Is Important for Business Growth',
    slug: 'why-statutory-compliance-matters',
    image: 'factory.jpg',
    summary: 'Compliance is often seen as paperwork. Managed well, it reduces risk, builds trust with clients and lenders, and gives a business a stronger base to grow from.',
    daysAgo: 21,
    markdown: `Many business owners think of statutory compliance as paperwork that takes time away from running the business. In practice, the registrations, records and filings that the law requires do more than avoid penalties. They shape how a business is seen by clients, lenders, investors and its own employees.

## Compliance reduces avoidable risk

Missed registrations, late payments of employee contributions or incomplete statutory registers can lead to interest, damages, penalties and, in some cases, prosecution. They also tend to surface at the worst possible time: during an inspection, a client audit, a funding round or a dispute. Most of these risks are avoidable with a clear view of which obligations apply and when they fall due.

## It builds trust with clients and partners

Larger clients and principal employers increasingly check the compliance status of their vendors and contractors before awarding work. Valid licences, regular EPF and ESI payments and up-to-date records are often a condition of being empanelled. A business that can show its compliance quickly wins work more easily.

## It supports funding and growth

Banks, investors and acquirers carry out due diligence. Gaps in labour, tax or regulatory compliance can delay a loan, reduce a valuation or become conditions in a deal. Businesses that keep their records organised from the start find these processes faster and cheaper.

## It protects employees and the workplace

Many statutory requirements exist to protect employees: social security contributions, safe working conditions, timely wages and a workplace free from harassment. Meeting them supports retention, morale and the employer's reputation.

## Compliance is ongoing, not one-time

Registrations are only the first step. Most laws also require periodic returns, renewals, registers, notices and changes whenever the business grows, moves or changes its activities. Requirements also vary by state, industry and number of employees, and they change over time. India's four Labour Codes, for example, consolidate many earlier labour laws, and the applicable rules and transition arrangements can differ from state to state.

## Where to start

1. List the registrations and licences your business holds, with their renewal dates.
2. Identify the obligations that apply based on your location, activity and headcount.
3. Set up a compliance calendar for filings, payments and renewals.
4. Review your position at least once a year, and whenever the business changes significantly.

If you would like help identifying the requirements that apply to your business, [contact Skill Matrix Partners](/contact).`,
  },
  {
    title: 'Essential Registrations Every New Business Should Evaluate',
    slug: 'essential-registrations-for-new-businesses',
    image: 'registration.jpg',
    summary: 'A practical overview of the registrations and licences a new business in India should check, depending on its location, activity and number of employees.',
    daysAgo: 14,
    markdown: `Starting a business involves more than incorporation. Depending on where you operate, what you do and how many people you employ, several registrations and licences may apply. The list below is a starting point for evaluating your requirements, not a complete or final list.

## Registrations most businesses should check

- **Shops and Establishments registration:** most commercial premises, including offices and shops, need to register under the relevant state's Shops and Establishments law. Rules, thresholds and procedures vary by state.
- **Goods and Services Tax (GST):** required once turnover crosses the applicable threshold, and in certain cases regardless of turnover, such as some inter-state supplies.
- **Professional Tax:** levied by certain states on employees and businesses. Where it applies, the employer usually needs to register, deduct it from salaries and pay it.
- **Trade licence:** many municipal bodies require a trade licence for commercial activity within their limits.

## Registrations linked to employees

- **Employees' Provident Fund (EPF):** generally applies to establishments employing 20 or more persons, and can be adopted voluntarily below that.
- **Employees' State Insurance (ESI):** generally applies to establishments with 10 or more employees in areas where the scheme is implemented, for employees within the wage limit.
- **Labour Welfare Fund:** applicable in certain states, with periodic contributions from employers and employees.
- **Contract labour registration:** principal employers engaging contract labour above the applicable threshold, and their contractors, may need a registration or licence.

## Registrations linked to the type of activity

- **Factory licence:** for premises carrying out manufacturing processes above the applicable thresholds.
- **Pollution Control Board consents:** Consent to Establish and Consent to Operate for activities in the relevant pollution categories.
- **Fire NOC:** depending on the type, height and occupancy of the building.
- **FSSAI registration or licence:** for any business that makes, stores, transports or sells food.
- **Building and Other Construction Workers (BOCW) registration:** for construction work above the applicable threshold.

## Points to keep in mind

- **Thresholds and rules change.** India's four Labour Codes consolidate many earlier labour laws, and state rules, thresholds and transition arrangements can differ. Always confirm the current requirement for your state.
- **Registration is the start, not the end.** Most registrations bring ongoing returns, registers, renewals and notices.
- **Growth triggers new obligations.** Crossing a headcount threshold, opening a new branch or starting a new activity can bring new requirements.

Every business is different. [Request a consultation](/contact) and we can help you identify the registrations that apply to yours.`,
  },
  {
    title: 'POSH Compliance: Responsibilities of Employers in India',
    slug: 'posh-compliance-employer-responsibilities',
    image: 'workplace.jpg',
    summary: 'What the Sexual Harassment of Women at Workplace Act, 2013 requires of employers: the Internal Committee, policy, awareness, inquiries and annual reporting.',
    daysAgo: 7,
    markdown: `The Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013, commonly called the POSH Act, places clear responsibilities on employers to prevent sexual harassment and to provide a fair process for complaints. It applies to workplaces across the public and private sectors, organised and unorganised.

## Constitute an Internal Committee

Every employer with 10 or more employees must constitute an **Internal Committee (IC)** at each office or administrative unit. Under the Act:

- the Presiding Officer must be a woman employed at a senior level;
- at least two members should be employees committed to the cause of women or with experience in social work or legal knowledge;
- one member must be from an NGO or association committed to the cause of women, or a person familiar with issues relating to sexual harassment;
- at least half of the members must be women;
- members hold office for up to three years.

Where an establishment has fewer than 10 employees, or the complaint is against the employer, complaints go to the **Local Committee** constituted by the District Officer.

## Put a policy in place and make it visible

Employers should adopt a written policy on the prevention of sexual harassment, display the consequences of sexual harassment and the order constituting the IC at a conspicuous place in the workplace, and make sure employees know how to raise a complaint.

## Raise awareness and train the committee

The Act requires employers to organise workshops and awareness programmes for employees at regular intervals, and orientation programmes for the members of the Internal Committee.

## Support a fair inquiry process

- A complaint should normally be made within three months of the incident; the IC may extend this by up to three more months for valid reasons.
- The IC may attempt conciliation if the complainant requests it, but monetary settlement cannot be the basis of conciliation.
- The inquiry must be completed within 90 days.
- The employer must act on the IC's recommendations within the time the Act provides, and must keep the identities and proceedings confidential.

The employer must also give the IC the facilities it needs, help with securing witnesses and information, and treat sexual harassment as misconduct under its service rules.

## File the annual report

The IC prepares an annual report and submits it to the employer and the District Officer. Organisations should keep records of complaints received, cases disposed of and awareness activities conducted.

## Consequences of non-compliance

An employer who fails to constitute an Internal Committee or to comply with the Act's provisions can be fined up to ₹50,000. Repeated violations can attract higher penalties and may lead to the cancellation or non-renewal of the business's licence or registration.

## How we can help

Skill Matrix Partners supports organisations with POSH compliance assessments, IC formation, policy documentation, awareness sessions, IC orientation and annual reporting. [Contact us](/contact) to review your current arrangements.`,
  },
  {
    title: 'How to Prepare for a Labour Law Audit',
    slug: 'how-to-prepare-for-a-labour-law-audit',
    image: 'documents.jpg',
    summary: 'A practical checklist of the records, registrations and processes to organise before a labour law audit, client compliance review or inspection.',
    daysAgo: 2,
    markdown: `Whether it is an internal review, an audit by a principal employer or client, or an inspection by an authority, a labour law audit is much easier when your records are organised in advance. The checklist below covers the areas most audits look at. The exact requirements depend on your state, industry, headcount and the laws that apply to you.

## 1. Registrations and licences

- Certificates for Shops and Establishments or factory registration, EPF, ESI, Professional Tax, Labour Welfare Fund and any contract labour registration or licence that applies.
- Check that each one is current, shows the correct address and activity, and has been renewed or amended where needed.

## 2. Employee records

- An up-to-date employee master with joining dates, designations and identity details.
- Appointment letters, and documents for joining, confirmation and exit.
- Proof of age and nominations where the law requires them.

## 3. Wages and attendance

- Attendance, leave and overtime records.
- Wage registers or payroll records showing earnings, deductions and the payment date.
- Evidence that wages meet the applicable minimum wage and are paid on time.
- Records of bonus and gratuity where applicable.

## 4. Social security contributions

- EPF and ESI challans and returns for the audit period, with proof of payment.
- A reconciliation between payroll and the contributions paid, so differences can be explained.
- Coverage of all eligible employees, including those who joined or left during the period.

## 5. Contractors and contract labour

- Contracts with each contractor, and the contractor's own registrations and licences.
- Evidence that contractors pay wages and statutory contributions for their workers, such as challans and wage records.
- Principal employer registration and any registers or returns required for contract labour.

## 6. Returns, notices and displays

- Copies of periodic and annual returns filed, with acknowledgements.
- Statutory notices and abstracts displayed at the workplace, where required.
- Correspondence with authorities, including any notices received and replies sent.

## 7. Workplace policies

- POSH policy, Internal Committee constitution and annual reports.
- Health and safety records where they apply, such as for factories and construction sites.
- Standing orders or service rules where applicable.

## Tips for a smoother audit

- **Run a self-review first.** Go through this checklist a few weeks before the audit and fix gaps early.
- **Keep one organised set of records.** A single folder per law and per period saves time and avoids confusion.
- **Document explanations.** Where something is pending or unusual, keep a short note explaining it.
- **Keep track of law changes.** India's four Labour Codes consolidate many earlier labour laws, and record-keeping and return formats can change as rules are notified. Confirm the current requirements for your state.

Skill Matrix Partners helps businesses prepare for audits, identify compliance gaps and organise documentation. [Talk to us](/contact) about a pre-audit review.`,
  },
]

const payload = await getPayload({ config })
const editorConfig = await editorConfigFactory.default({ config: payload.config })

// Thumbnails are stock photos kept in seed/ (Unsplash licence, see public/images/CREDITS.md).
const thumbnail = async (file: string, alt: string) =>
  (await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), 'seed', file) })).id

for (const a of ARTICLES) {
  const existing = (await payload.find({ collection: 'insights', where: { slug: { equals: a.slug } }, limit: 1, draft: true })).docs[0]
  if (existing) {
    // Backfill a missing thumbnail without touching anything else, so edits made in the admin are kept.
    if (!existing.thumbnail)
      await payload.update({ collection: 'insights', id: existing.id, data: { thumbnail: await thumbnail(a.image, a.title) }, overrideAccess: true })
    continue
  }
  await payload.create({
    collection: 'insights',
    draft: true,
    data: {
      title: a.title,
      slug: a.slug,
      summary: a.summary,
      date: new Date(Date.now() - a.daysAgo * 864e5).toISOString(),
      thumbnail: await thumbnail(a.image, a.title),
      content: convertMarkdownToLexical({ editorConfig, markdown: a.markdown }),
      _status: 'draft',
    },
    overrideAccess: true,
  })
  payload.logger.info(`Draft created: ${a.title}`)
}
