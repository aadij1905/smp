import type { IconName } from '@/components/Icon'
import { LIBRARY, RESOURCES } from './library'

export type NavLink = { href: string; label: string; icon?: IconName }
// `mega` items open a full-width panel of icon tiles (e-Library, Resources); the rest open a plain list.
export type NavItem = NavLink & { children?: NavLink[]; mega?: string }

export const NAV: NavItem[] = [
  {
    href: '/about', label: 'About Us', children: [
      { href: '/about', label: 'Overview' },
      { href: '/about#what-we-do', label: 'What We Do' },
      { href: '/about#approach', label: 'Our Approach' },
      { href: '/about#mission-vision', label: 'Mission and Vision' },
      { href: '/about#leadership', label: 'Leadership and Management' },
      { href: '/about#network', label: 'Our Network' },
      { href: '/about#presence', label: 'Our Presence' },
      { href: '/clients', label: 'Our Clients' },
    ],
  },
  {
    href: '/services', label: 'Services',
    children: [{ href: '/services', label: 'All Services' }], // category links are appended by the layout
  },
  { href: '/e-library', label: 'e-Library', mega: 'Explore the e-Library', children: LIBRARY.map((l) => ({ href: `/e-library/${l.slug}`, label: l.title, icon: l.icon })) },
  { href: '/insights', label: 'Resources', mega: 'Explore Resources', children: RESOURCES.map((r) => ({ href: r.href, label: r.title, icon: r.icon })) },
]

// Header buttons already go to these, so they only appear in the footer.
export const FOOTER_NAV: NavLink[] = [
  { href: '/about', label: 'About Us' },
  { href: '/clients', label: 'Our Clients' },
  { href: '/services', label: 'Services' },
  { href: '/e-library', label: 'e-Library' },
  { href: '/insights', label: 'Articles and Insights' },
  { href: '/regulatory-updates', label: 'Regulatory Updates' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/faqs', label: 'FAQs' },
  { href: '/register-vendor', label: 'Partner With Us' },
  { href: '/contact', label: 'Contact Us' },
]
