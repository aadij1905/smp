import type { CollectionConfig } from 'payload'
import { notifyOnCreate } from '../lib/notify'

// Vendor/partner applications from /register-vendor. Admin approves and maps them to client enquiries.
export const Vendors: CollectionConfig = {
  slug: 'vendors',
  admin: {
    group: 'Leads',
    useAsTitle: 'company',
    defaultColumns: ['company', 'contactPerson', 'city', 'services', 'status', 'createdAt'],
    listSearchableFields: ['company', 'contactPerson', 'email', 'city', 'statesServed'],
  },
  defaultSort: '-createdAt',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'company', type: 'text', required: true },
    { name: 'contactPerson', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'city', type: 'text', required: true },
    { name: 'statesServed', type: 'text', admin: { description: 'States / cities the vendor can cover' } },
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
    { name: 'experienceYears', type: 'number', label: 'Years in business', min: 0 },
    { name: 'gstin', type: 'text', label: 'GSTIN' },
    { name: 'website', type: 'text' },
    { name: 'about', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Approved', value: 'approved' },
        { label: 'Active', value: 'active' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar', description: 'Only Approved/Active vendors can be mapped to clients' },
    },
    { name: 'notes', type: 'textarea', admin: { position: 'sidebar' } },
    {
      name: 'suggestedClients',
      type: 'ui',
      admin: { components: { Field: '/components/admin/Suggestions#SuggestedClients' } },
    },
    { name: 'engagements', label: 'Mapped clients', type: 'join', collection: 'engagements', admin: { defaultColumns: ['title', 'status', 'createdAt'] }, on: 'vendor' },
  ],
  hooks: {
    afterChange: [
      notifyOnCreate(
        'vendor',
        (d) => `New vendor registration: ${d.company}`,
        (d, ctx) => [
          ['Company', d.company],
          ['Name', d.contactPerson],
          ['Email', d.email],
          ['Phone', d.phone],
          ['City', d.city],
          ['States', d.statesServed],
          ['Service', ctx.servicesText],
          ['Experience', d.experienceYears],
          ['GSTIN', d.gstin],
          ['Website', d.website],
          ['Message', d.about],
        ],
      ),
    ],
  },
}
