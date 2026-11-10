import type { Payload, TypedUser } from 'payload'

const A = '/admin/collections'

// Shown above Payload's default collection cards on /admin.
export async function Dashboard({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
  const count = (collection: Parameters<Payload['count']>[0]['collection'], where = {}) =>
    payload.count({ collection, where }).then((r) => r.totalDocs)

  const [newEnq, monthEnq, newVendors, leads, services, team, insights, recent] = await Promise.all([
    count('enquiries', { status: { equals: 'new' } }),
    count('enquiries', { createdAt: { greater_than_equal: monthStart } }),
    count('vendors', { status: { equals: 'new' } }),
    count('verifications', { verifiedAt: { exists: true } }),
    count('services', { _status: { equals: 'published' } }),
    count('team', { _status: { equals: 'published' } }),
    count('insights', { _status: { equals: 'published' } }),
    payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 5, depth: 0 }).then((r) => r.docs),
  ])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const name = user && 'email' in user ? String(user.email).split('@')[0] : ''

  const stats = [
    { label: 'New enquiries', value: newEnq, href: `${A}/enquiries?where[status][equals]=new`, tone: 'gold', icon: '✉️' },
    { label: 'Enquiries this month', value: monthEnq, href: `${A}/enquiries`, icon: '📈' },
    { label: 'New vendor applications', value: newVendors, href: `${A}/vendors?where[status][equals]=new`, tone: newVendors ? 'gold' : undefined, icon: '🤝' },
    { label: 'Verified download leads', value: leads, href: `${A}/verifications`, icon: '🔐' },
    { label: 'Live services', value: services, href: `${A}/services`, icon: '🧩' },
    { label: 'Partners & team', value: team, href: `${A}/team`, icon: '👥' },
    { label: 'Published insights', value: insights, href: `${A}/insights`, icon: '🎥' },
  ]
  const actions = [
    ['🤝 Review vendors', `${A}/vendors`],
    ['＋ New insight / vlog', `${A}/insights/create`],
    ['＋ Team member', `${A}/team/create`],
    ['＋ Testimonial', `${A}/testimonials/create`],
    ['⬆ Upload a download', `${A}/downloads/create`],
    ['⚙ Contact settings', '/admin/globals/settings'],
    ['↗ View website', '/'],
    // The outreach engine is a separate app (../outreach); link to it when its URL is set.
    ...(process.env.OUTREACH_URL ? [['📤 Outreach', process.env.OUTREACH_URL]] : []),
  ]

  return (
    <div className="smp-dash">
      <section className="smp-hero">
        <div>
          <p className="smp-eyebrow">Skill Matrix Partners · Admin</p>
          <h1>{greeting}{name && `, ${name}`}</h1>
          <p>{newEnq > 0 ? `You have ${newEnq} new ${newEnq === 1 ? 'enquiry' : 'enquiries'} waiting.` : 'All enquiries are handled. Nice work.'}</p>
        </div>
        <div className="smp-actions">
          {actions.map(([label, href]) => (
            <a key={href} href={href} target={href === '/' ? '_blank' : undefined} rel="noreferrer">{label}</a>
          ))}
        </div>
      </section>

      <section className="smp-stats">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`smp-stat${s.tone ? ` smp-stat--${s.tone}` : ''}`}>
            <span className="smp-stat__icon" aria-hidden>{s.icon}</span>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </a>
        ))}
      </section>

      <section className="smp-panel">
        <header>
          <h2>Latest enquiries</h2>
          <a href={`${A}/enquiries`}>View all →</a>
        </header>
        {recent.length === 0 ? (
          <p className="smp-empty">No enquiries yet. They'll appear here as soon as someone fills in the website form.</p>
        ) : (
          <table>
            <thead><tr><th>Name</th><th>Company</th><th>Service</th><th>Received</th><th>Status</th></tr></thead>
            <tbody>
              {recent.map((e) => (
                <tr key={e.id}>
                  <td><a href={`${A}/enquiries/${e.id}`}>{e.name}</a><small>{e.email}</small></td>
                  <td>{e.company || '—'}</td>
                  <td>{e.service || '—'}</td>
                  <td>{new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  <td><span className={`smp-pill smp-pill--${e.status}`}>{e.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
