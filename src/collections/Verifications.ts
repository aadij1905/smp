import type { CollectionConfig } from 'payload'

// OTP state per email. Only touched by server actions; admins can view (read-only) as a lead list.
export const Verifications: CollectionConfig = {
  slug: 'verifications',
  labels: { singular: 'Download lead', plural: 'Download leads' },
  admin: { group: 'Leads', useAsTitle: 'email', defaultColumns: ['email', 'name', 'verifiedAt', 'updatedAt'] },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    { name: 'name', type: 'text' },
    { name: 'phone', type: 'text' },
    { name: 'codeHash', type: 'text', admin: { hidden: true } },
    { name: 'expiresAt', type: 'date', admin: { hidden: true } },
    { name: 'sentAt', type: 'date', admin: { hidden: true } },
    { name: 'attempts', type: 'number', defaultValue: 0, admin: { hidden: true } },
    { name: 'verifiedAt', type: 'date', admin: { readOnly: true } },
  ],
}
