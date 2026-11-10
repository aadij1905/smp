import type { IconName } from '@/components/Icon'

// e-Library sections. Entries for each section are managed in the admin (Website → e-Library).
export const LIBRARY = [
  { slug: 'minimum-wages', title: 'Minimum Wages', icon: 'wages', intro: 'State-wise minimum wage rates and variable dearness allowance notifications.' },
  { slug: 'professional-tax', title: 'Professional Tax', icon: 'tax', intro: 'Professional Tax slabs, due dates and registration requirements in the states that levy it.' },
  { slug: 'labour-welfare-fund', title: 'Labour Welfare Fund', icon: 'welfare', intro: 'Employer and employee contribution rates, periodicity and due dates by state.' },
  { slug: 'leave-and-working-hours', title: 'Leave and Working Hours', icon: 'clock', intro: 'Working hours, overtime, weekly off and leave entitlements under state laws.' },
  { slug: 'holidays-list', title: 'Holidays List', icon: 'calendar', intro: 'National, festival and state holidays notified for establishments.' },
  { slug: 'compliance-calendar', title: 'Compliance Calendar', icon: 'checklist', intro: 'Monthly and annual due dates for statutory payments, returns and renewals.' },
] as const satisfies readonly { slug: string; title: string; icon: IconName; intro: string }[]

export type LibrarySlug = (typeof LIBRARY)[number]['slug']

export const RESOURCES = [
  { href: '/insights', title: 'Articles and Insights', icon: 'article', intro: 'Practical explainers on labour law, registrations, HR and POSH.' },
  { href: '/regulatory-updates', title: 'Regulatory Updates', icon: 'bell', intro: 'Recent EPFO and ESIC circulars that may affect employers.' },
  { href: '/downloads', title: 'Downloads', icon: 'download', intro: 'Checklists, guides and templates for compliance management.' },
  { href: '/faqs', title: 'FAQs', icon: 'help', intro: 'Answers to common questions about our services and process.' },
] as const satisfies readonly { href: string; title: string; icon: IconName; intro: string }[]

// States and union territories, for filtering e-Library entries. "Central" covers central-sphere notifications.
export const STATES = [
  'Central', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
] as const
