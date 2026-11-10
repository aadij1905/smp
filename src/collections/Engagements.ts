import { APIError, type CollectionConfig, type Where } from 'payload'
import { CLIENT_MAPPABLE, VENDOR_MAPPABLE } from '../lib/matching'

const relId = (r: unknown) => (r && typeof r === 'object' ? (r as { id: number }).id : (r as number))

// One client ↔ vendor mapping. Phase 2 hangs documents, invoices and payments off this record.
export const Engagements: CollectionConfig = {
  slug: 'engagements',
  labels: { singular: 'Mapping', plural: 'Client–vendor mappings' },
  admin: {
    group: 'Leads',
    useAsTitle: 'title',
    defaultColumns: ['title', 'services', 'status', 'createdAt'],
    description: 'Created from the "Suggested" panels on a client enquiry or vendor, or manually here.',
  },
  defaultSort: '-createdAt',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', admin: { readOnly: true, description: 'Set automatically' } },
    {
      name: 'client',
      type: 'relationship',
      relationTo: 'enquiries',
      required: true,
      filterOptions: ({ data }): Where => ({ or: [{ status: { in: [...CLIENT_MAPPABLE] } }, { id: { equals: relId(data?.client) } }] }),
    },
    {
      name: 'vendor',
      type: 'relationship',
      relationTo: 'vendors',
      required: true,
      filterOptions: ({ data }): Where => ({ or: [{ status: { in: [...VENDOR_MAPPABLE] } }, { id: { equals: relId(data?.vendor) } }] }),
    },
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'proposed',
      options: [
        { label: 'Proposed', value: 'proposed' },
        { label: 'In progress', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', admin: { position: 'sidebar' } },
  ],
  hooks: {
    // Enforced server-side too (filterOptions only restricts the picker).
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        const clientId = data.client ?? originalDoc?.client
        const vendorId = data.vendor ?? originalDoc?.vendor
        const [client, vendor] = await Promise.all([
          req.payload.findByID({ collection: 'enquiries', id: relId(clientId), depth: 0, req }),
          req.payload.findByID({ collection: 'vendors', id: relId(vendorId), depth: 0, req }),
        ])
        // Only gate new pairings; an existing mapping must stay editable (e.g. marked completed) after the client is closed.
        const newPair = operation === 'create' || relId(clientId) !== relId(originalDoc?.client) || relId(vendorId) !== relId(originalDoc?.vendor)
        if (newPair && !CLIENT_MAPPABLE.includes(client.status as never))
          throw new APIError(`Client "${client.name}" must be Approved before mapping.`, 400, null, true)
        if (newPair && !VENDOR_MAPPABLE.includes(vendor.status as never))
          throw new APIError(`Vendor "${vendor.company}" must be Approved or Active before mapping.`, 400, null, true)
        if (operation === 'create') {
          const dup = await req.payload.count({
            collection: 'engagements',
            where: { client: { equals: client.id }, vendor: { equals: vendor.id }, status: { not_in: ['cancelled', 'completed'] } },
            req,
          })
          if (dup.totalDocs) throw new APIError('This client is already mapped to this vendor.', 400, null, true)
        }
        return { ...data, title: `${client.name}${client.company ? ` (${client.company})` : ''} ↔ ${vendor.company}` }
      },
    ],
  },
}
