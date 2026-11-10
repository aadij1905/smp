import type { Payload } from 'payload'
import type { Enquiry, Vendor } from '@/payload-types'
import { CLIENT_MAPPABLE, VENDOR_MAPPABLE, match, type Match } from '@/lib/matching'
import { MapButton } from './MapButton'

type Props = { id?: number | string; payload: Payload }
const A = '/admin/collections'
const ok = (list: readonly string[], s?: string | null) => list.includes(s ?? '')

async function context(payload: Payload, side: 'client' | 'vendor', id: number | string) {
  const [services, mapped] = await Promise.all([
    payload.find({ collection: 'services', limit: 300, depth: 0, pagination: false, select: { title: true, shortName: true } }),
    payload.find({ collection: 'engagements', where: { [side]: { equals: id }, status: { not_in: ['cancelled', 'completed'] } }, limit: 500, depth: 0 }),
  ])
  const names = new Map(services.docs.map((s) => [String(s.id), s.shortName || s.title]))
  const other = side === 'client' ? 'vendor' : 'client'
  const already = new Set(mapped.docs.map((e) => String(typeof e[other] === 'object' ? e[other].id : e[other])))
  return { names, already }
}

function Panel({ title, hint, rows }: { title: string; hint: string; rows: React.ReactNode[] }) {
  return (
    <div className="smp-panel smp-suggest">
      <header><h2>{title}</h2></header>
      <p className="smp-muted">{hint}</p>
      {rows.length ? (
        <table>
          <thead><tr><th>Name</th><th>Matching services</th><th>Location</th><th>Status</th><th /></tr></thead>
          <tbody>{rows}</tbody>
        </table>
      ) : (
        <p className="smp-empty">No unmapped matches. A match needs at least one shared service; already-mapped ones are listed below.</p>
      )}
    </div>
  )
}

const Row = ({ href, name, sub, m, names, location, status, button }: {
  href: string; name: string; sub?: string | null; m: Match; names: Map<string, string>; location?: string | null; status?: string | null; button: React.ReactNode
}) => (
  <tr>
    <td><a href={href}>{name}</a>{sub && <small>{sub}</small>}</td>
    <td>{m.serviceIds.map((s) => <span key={s} className="smp-pill">{names.get(s) ?? s}</span>)}</td>
    <td>{m.city ? <span className="smp-pill smp-pill--converted">✓ {location}</span> : <span className="smp-muted">{location || '—'}</span>}</td>
    <td><span className={`smp-pill smp-pill--${status}`}>{status}</span></td>
    <td>{button}</td>
  </tr>
)

/** On a vendor: approved-or-not clients who need this vendor's services, best matches first. */
export async function SuggestedClients({ id, payload }: Props) {
  if (!id) return null
  const vendor = (await payload.findByID({ collection: 'vendors', id, depth: 0 })) as Vendor
  const { names, already } = await context(payload, 'vendor', id)
  const clients = await payload.find({ collection: 'enquiries', where: { services: { in: (vendor.services ?? []) as number[] }, status: { not_equals: 'closed' } }, limit: 200, depth: 0 })
  const vendorOk = ok(VENDOR_MAPPABLE, vendor.status)

  const rows = clients.docs
    .filter((c) => !already.has(String(c.id)))
    .map((c) => ({ c, m: match(c, vendor) }))
    .filter((x): x is { c: Enquiry; m: Match } => Boolean(x.m))
    .sort((a, b) => b.m.score - a.m.score)
    .map(({ c, m }) => (
      <Row key={c.id} href={`${A}/enquiries/${c.id}`} name={c.name} sub={c.company} m={m} names={names} location={c.city} status={c.status}
        button={<MapButton client={c.id} vendor={vendor.id} services={m.serviceIds}
          disabled={!vendorOk ? 'Approve vendor first' : !ok(CLIENT_MAPPABLE, c.status) ? 'Client not approved' : undefined} />} />
    ))

  return <Panel title="Suggested clients" hint="Clients needing this vendor's services. ✓ means the location also matches. Both sides must be approved to map." rows={rows} />
}

/** On a client enquiry: vendors offering the requested services, best matches first. */
export async function SuggestedVendors({ id, payload }: Props) {
  if (!id) return null
  const client = (await payload.findByID({ collection: 'enquiries', id, depth: 0 })) as Enquiry
  const { names, already } = await context(payload, 'client', id)
  const vendors = await payload.find({ collection: 'vendors', where: { services: { in: (client.services ?? []) as number[] }, status: { not_equals: 'rejected' } }, limit: 200, depth: 0 })
  const clientOk = ok(CLIENT_MAPPABLE, client.status)

  const rows = vendors.docs
    .filter((v) => !already.has(String(v.id)))
    .map((v) => ({ v, m: match(client, v) }))
    .filter((x): x is { v: Vendor; m: Match } => Boolean(x.m))
    .sort((a, b) => b.m.score - a.m.score)
    .map(({ v, m }) => (
      <Row key={v.id} href={`${A}/vendors/${v.id}`} name={v.company} sub={v.contactPerson} m={m} names={names}
        location={[v.city, v.statesServed].filter(Boolean).join(' · ')} status={v.status}
        button={<MapButton client={client.id} vendor={v.id} services={m.serviceIds}
          disabled={!clientOk ? 'Approve client first' : !ok(VENDOR_MAPPABLE, v.status) ? 'Vendor not approved' : undefined} />} />
    ))

  return <Panel title="Suggested vendors" hint="Vendors offering the requested services. ✓ means they cover the client's city. Both sides must be approved to map." rows={rows} />
}
