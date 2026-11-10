import type { CollectionConfig } from 'payload'
import { notifyOnCreate } from '../lib/notify'

// Created only via the contact form server action (overrideAccess); admins read/manage.
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Client enquiry', plural: 'Client enquiries' },
  admin: { group: 'Leads',
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'city', 'services', 'status', 'createdAt'],
  },
  defaultSort: '-createdAt',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'company', type: 'text' },
    { name: 'city', label: 'State and city', type: 'text' },
    { name: 'industry', label: 'Industry or business activity', type: 'text' },
    { name: 'preferredContact', label: 'Preferred contact method', type: 'text' },
    { name: 'service', type: 'text', admin: { readOnly: true, description: 'As typed on the website form' } },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: { description: 'Used for vendor matching. Auto-filled from the form; adjust if needed.' },
    },
    { name: 'message', type: 'textarea', required: true },
    { name: 'source', type: 'text', admin: { readOnly: true, description: 'Page the form was sent from' } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Approved (can be mapped)', value: 'approved' },
        { label: 'Converted', value: 'converted' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar', description: 'Only Approved/Converted clients can be mapped to vendors' },
    },
    { name: 'notes', type: 'textarea', admin: { position: 'sidebar' } },
    {
      name: 'suggestedVendors',
      type: 'ui',
      admin: { components: { Field: '/components/admin/Suggestions#SuggestedVendors' } },
    },
    { name: 'engagements', label: 'Mapped vendors', type: 'join', collection: 'engagements', admin: { defaultColumns: ['title', 'status', 'createdAt'] }, on: 'client' },
  ],
  hooks: {
    afterChange: [
      notifyOnCreate(
        'enquiry',
        (d) => `New enquiry: ${d.name}${d.company ? ` (${d.company})` : ''}`,
        (d) => [
          ['Name', d.name],
          ['Email', d.email],
          ['Phone', d.phone],
          ['Company', d.company],
          ['City', d.city],
          ['Industry', d.industry],
          ['Preferred contact', d.preferredContact],
          ['Service', d.service],
          ['Message', d.message],
          ['Page', d.source],
        ],
      ),
    ],
  },
}
