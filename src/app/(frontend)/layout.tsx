import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { getServiceAreas, getSettings, SITE_URL } from '@/lib/data'
import { Nav } from '@/components/Nav'
import { FOOTER_NAV } from '@/lib/nav'
import './styles.css'

// Brand font is Alfabet (Adobe Fonts). Set NEXT_PUBLIC_TYPEKIT_ID to your Adobe Fonts web project ID to load it; Inter is the fallback.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const typekit = process.env.NEXT_PUBLIC_TYPEKIT_ID

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Skill Matrix Partners | Statutory Compliance, Legal Support & HR Services', template: '%s | Skill Matrix Partners' },
  description:
    'Skill Matrix Partners helps businesses navigate India\'s regulatory environment through statutory compliance, legal support, HR and payroll services, with an expanding pan-India network of professional associates.',
  openGraph: { siteName: 'Skill Matrix Partners', type: 'website', images: ['/logo.svg'] },
  icons: { icon: '/logo.svg' },
}


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [s, areas] = await Promise.all([getSettings(), getServiceAreas()])
  const phones = s.phones?.map((p) => p.number) ?? []
  const social = Object.entries(s.social ?? {}).filter(([k, v]) => k !== 'id' && v) as [string, string][]

  return (
    <html lang="en" className={inter.variable}>
      {typekit && <head><link rel="stylesheet" href={`https://use.typekit.net/${typekit}.css`} /></head>}
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <header className="header">
          <div className="wrap header-in">
            <Link href="/" className="brand" aria-label="Skill Matrix Partners home">
              <img src="/logo-full.svg" alt="" width={228} height={52} />
            </Link>
            <Nav serviceLinks={areas.map((a) => ({ href: `/services#${a.id}`, label: a.title }))} />
          </div>
        </header>

        <main id="main">{children}</main>

        <footer className="footer">
          <div className="wrap footer-grid">
            <div>
              <div className="footer-brand">
                <img src="/logo-full-white.svg" alt="Skill Matrix Partners: Smart Compliance, Smarter Business" width={243} height={84} />
              </div>
              <p>Your Compliance Partner. Your Business Support Network.</p>
              <p className="footer-about">
                Statutory registrations, labour law compliance, HR and payroll, legal documentation and POSH support for businesses
                across India, through an expanding network of professional associates.
              </p>
              {social.length > 0 && (
                <p className="social">
                  {social.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer">{k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1)}</a>)}
                </p>
              )}
            </div>
            <div>
              <h4>Company</h4>
              {FOOTER_NAV.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            </div>
            <div>
              <h4>Services</h4>
              {areas.map((a) => <Link key={a.id} href={`/services#${a.id}`}>{a.title}</Link>)}
            </div>
            <div>
              <h4>Contact</h4>
              {s.address && <p>{s.address}</p>}
              {s.branches && <p>Branch office: {s.branches}</p>}
              {phones.map((p) => <a key={p} href={`tel:${p.replace(/[^\d+]/g, '')}`}>{p}</a>)}
              <a href={`mailto:${s.email}`}>{s.email}</a>
              <Link href="/contact" className="btn btn-sm btn-accent">Request a Service</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="wrap footer-bottom-in">
              <span>© {new Date().getFullYear()} Skill Matrix Partners. All rights reserved.</span>
              <span><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link></span>
            </div>
          </div>
        </footer>

        {s.whatsapp && (
          <a className="whatsapp" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2Z"/></svg>
          </a>
        )}
      </body>
    </html>
  )
}
