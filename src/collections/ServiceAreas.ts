import type { CollectionConfig } from 'payload'

const isAdmin = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

// The six categories on the Services page, the homepage carousel, the menu and the footer.
export const ServiceAreas: CollectionConfig = {
  slug: 'service-areas',
  labels: { singular: 'Service category', plural: 'Service categories' },
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  admin: { group: 'Website', useAsTitle: 'title', defaultColumns: ['title', 'order'] },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { position: 'sidebar', description: 'Link anchor, e.g. "labour-law". Changing it breaks old links.' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar', description: 'Lower shows first' } },
    { name: 'icon', type: 'select', options: ['registration', 'labour', 'payroll', 'legal', 'posh', 'industrial'], defaultValue: 'registration' },
    { name: 'short', type: 'textarea', label: 'Short description', admin: { description: 'Shown on the homepage carousel card' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'intro', type: 'textarea' },
    { name: 'items', label: 'Bullet list', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'note', type: 'textarea', admin: { description: 'Line shown under the bullets' } },
  ],
}
