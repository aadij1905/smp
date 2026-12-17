import type { CollectionConfig } from 'payload'

const isAdmin = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

// Long text pages (Privacy Policy, Terms of Use). The slug matches the page address.
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Text page', plural: 'Text pages' },
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  admin: { group: 'Website', useAsTitle: 'title', defaultColumns: ['title', 'slug'] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { position: 'sidebar', description: '"privacy" or "terms"' } },
    { name: 'updated', type: 'text', label: 'Dates line', admin: { description: 'e.g. Last updated: 3 November 2026' } },
    { name: 'body', type: 'richText', required: true },
  ],
}
