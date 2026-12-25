// Starting text for the editable pages. The seed script copies it into the admin; pages fall back to it for any field left empty.
// Array items are { text } objects so they have the same shape as the admin data.
const L = (...a: string[]) => a.map((text) => ({ text }))

export const HOME = {
  headlineStart: 'Simplifying Compliance.',
  headlineEmphasis: 'Strengthening Businesses.',
  headlineEnd: 'Connecting India.',
  lead: 'Your partner for statutory compliance, legal support and business solutions. We help businesses manage registrations, labour law, payroll and legal requirements across India.',
  highlights: [
    { icon: 'registration', title: 'Registrations and Licensing', text: 'Shops and Establishments, trade, labour and factory licences.' },
    { icon: 'labour', title: 'Labour Law Compliance', text: 'EPF, ESI, contract labour, BOCW, audits and inspections.' },
    { icon: 'payroll', title: 'HR and Payroll', text: 'Payroll processing, employee records and HR policies.' },
    { icon: 'legal', title: 'Legal and POSH', text: 'Agreements, legal documentation and POSH compliance.' },
  ],
  whyTitle: 'Why Skill Matrix Partners',
  whyText: 'From registrations and licensing to ongoing statutory compliance, payroll and legal documentation, we connect businesses with the right expertise. You spend less time on paperwork and more time on the business.',
  whyPoints: [
    { title: 'Pan-India reach', text: 'An expanding network of professionals serving businesses across multiple states.' },
    { title: 'Expert assistance', text: 'Experienced professionals for statutory, legal and HR requirements.' },
    { title: 'Simplified processes', text: 'Structured workflows that make compliance easier to manage.' },
    { title: 'Transparent approach', text: 'Clear communication, defined service requirements and regular updates.' },
  ],
  servicesTitle: 'End-to-end Compliance Services',
  servicesLead: 'Registrations, labour law, HR and payroll, legal documentation, POSH and industrial compliance for businesses of every size.',
  challengesTitle: 'Compliance Challenges, Simplified',
  challengesLead: 'Running a business involves far more than products and services. We look after the compliance work around it.',
  challenges: L(
    'Central and state requirements that change over time',
    'Multiple registrations across departments and government portals',
    'Limited in-house expertise in labour law, HR and legal matters',
    'Coordinating different service providers across locations',
  ),
  solutions: L(
    'We identify the requirements that apply to your business',
    'Document checklists, application support and progress tracking',
    'Access to experienced compliance, HR and legal professionals',
    'A single point of coordination through our network across India',
  ),
  presenceTitle: 'Our Presence Across India',
  presenceText: 'Our associate network covers 28 states and 4 union territories, and continues to grow.',
  ctaTitle: 'Get Started Today',
  ctaText: 'Tell us about your business and requirements. Our team will review them and suggest the next steps.',
}

export const PRESENCE_DEFAULT = [
  { region: 'North India', states: 'Punjab, Himachal Pradesh, Rajasthan, Delhi (NCT), Haryana, Uttar Pradesh, Uttarakhand, Chandigarh' },
  { region: 'Northeast India', states: 'Assam, Manipur, Sikkim, Mizoram, Nagaland, Arunachal Pradesh, Tripura, Meghalaya' },
  { region: 'West & Central India', states: 'Maharashtra, Chhattisgarh, Madhya Pradesh, Gujarat, Goa, Dadra & Nagar Haveli and Daman & Diu' },
  { region: 'South India', states: 'Tamil Nadu, Karnataka, Telangana, Andhra Pradesh, Kerala, Puducherry' },
  { region: 'East India', states: 'Odisha, Jharkhand, Bihar, West Bengal' },
]

export const ABOUT = {
  heroTitle: 'Simplifying the complexities of business compliance',
  introLead: 'Skill Matrix Partners is a professional consulting and compliance services organisation committed to helping businesses manage their statutory, legal, human resource and regulatory requirements.',
  introParagraphs: L(
    'We understand that running a business involves more than delivering products and services. Organisations must also navigate registrations, licences, labour law requirements, employment regulations, documentation, government portals and ongoing compliance obligations.',
    'Our objective is to simplify these responsibilities by providing coordinated professional assistance, practical solutions and access to relevant expertise.',
  ),
  whatWeDoTitle: 'Support at every stage of your compliance journey',
  whatWeDoParagraphs: L(
    'We support businesses at different stages of their compliance journey, from initial registrations and documentation to recurring statutory requirements, HR support and legal assistance.',
    'Our services are designed to help startups, small and medium-sized enterprises, established businesses, contractors, industrial establishments and other organisations identify their requirements and access appropriate professional support.',
  ),
  approachTitle: 'How we work',
  approach: [
    { title: 'Understand', text: "We begin by understanding the client's business, location, industry and specific compliance requirements." },
    { title: 'Assess', text: 'We identify the applicable services, documentation requirements, expected timelines and relevant dependencies.' },
    { title: 'Connect', text: 'We coordinate with suitable professionals and associates based on the nature and location of the assignment.' },
    { title: 'Execute', text: 'We facilitate the service through structured coordination, document management and progress tracking.' },
    { title: 'Update', text: 'We aim to keep clients informed about progress, pending documents, important milestones and completion status.' },
  ],
  mission: 'To simplify statutory compliance and legal processes for businesses by connecting clients with experienced professionals, standardising service delivery and leveraging technology to create a more transparent and efficient compliance ecosystem.',
  vision: 'To build a trusted, technology-enabled, pan-India compliance ecosystem that connects businesses, professionals and service providers through a single, accessible platform.',
  networkTitle: 'One coordinated ecosystem',
  networkParagraphs: L(
    'Skill Matrix Partners is developing an expanding network of professional associates and service providers to facilitate compliance services across India.',
    'Our objective is to create a coordinated ecosystem in which clients can access relevant expertise without having to independently search for different service providers for every requirement.',
  ),
  commitmentTitle: 'Our commitment',
  commitmentParagraphs: L(
    'We believe that compliance should not be viewed merely as a regulatory obligation. When managed effectively, it supports better governance, reduces avoidable business risks and creates a stronger foundation for growth.',
    'We are committed to building long-term professional relationships through responsible service, transparent communication and a practical understanding of business needs.',
  ),
  commitmentGoal: 'Our goal is simple: to make compliance easier to understand, easier to access and easier to manage.',
  technologyTitle: 'Moving towards a connected compliance platform',
  technologyParagraphs: L(
    'Skill Matrix Partners is working towards a more connected approach to statutory compliance and business support. Our long-term vision is to combine professional expertise, structured workflows and technology to simplify the way clients access services and collaborate with service providers.',
    'We aim to develop a platform where clients can communicate their requirements, submit documents, monitor assignment progress and receive updates, while professional associates can collaborate through a coordinated service-delivery network.',
    'By bringing clients, professionals and administrative processes together, we aspire to make compliance services more accessible, organised and transparent. Our vision is to transform fragmented compliance services into a connected, technology-enabled ecosystem.',
  ),
  leadershipTitle: 'Leadership and management',
  presenceTitle: 'An Expanding Network Across India',
}

// Overlay the admin's non-empty values on the defaults, so an empty field never blanks the page.
export function withDefaults<T extends object>(defaults: T, doc: unknown): T {
  const out = { ...defaults } as Record<string, unknown>
  const d = (doc ?? {}) as Record<string, unknown>
  for (const k of Object.keys(defaults)) {
    const v = d[k]
    if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) out[k] = v
  }
  return out as T
}
