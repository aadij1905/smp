'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { NAV, type NavLink } from '@/lib/nav'
import { Icon } from './Icon'

export function Nav({ serviceLinks = [] }: { serviceLinks?: NavLink[] }) {
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState<string | null>(null) // which dropdown is expanded in the mobile menu
  const path = usePathname()
  return (
    <div className={`menu${open ? ' open' : ''}`}>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => { setOpen(!open); setSub(null) }}>
        <span /><span /><span />
      </button>
      <nav onClick={() => { setOpen(false); (document.activeElement as HTMLElement | null)?.blur() }}>
        {NAV.map(({ href, label, children: base, mega }) => {
          const children = href === '/services' && base ? [...base, ...serviceLinks] : base
          const link = <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>
          if (!children) return link
          // Desktop: opens on hover or keyboard focus (CSS :focus-within). Mobile: the toggle button expands it.
          const expanded = sub === href
          return (
            <div key={href} className={`dropdown${mega ? ' mega' : ''}${expanded ? ' expanded' : ''}`}>
              {link}
              <button
                type="button"
                className="dropdown-toggle"
                aria-expanded={expanded}
                onClick={(e) => { e.stopPropagation(); setSub(expanded ? null : href) }}
              >
                {label}
              </button>
              <div className="dropdown-menu">
                {mega ? (
                  <div className="wrap">
                    <p className="mega-title"><Link href={href}>{mega} ›</Link></p>
                    <div className="mega-grid">
                      {children.map((c) => <Link key={c.href} href={c.href}>{c.icon && <Icon name={c.icon} size={30} />}{c.label}</Link>)}
                    </div>
                  </div>
                ) : (
                  children.map((c) => <Link key={c.href} href={c.href}>{c.label}</Link>)
                )}
              </div>
            </div>
          )
        })}
        <Link href="/contact#enquire" className="btn btn-sm">Request a Service</Link>
        <Link href="/register-vendor" className="btn btn-sm btn-ghost">Become an Associate</Link>
      </nav>
    </div>
  )
}
