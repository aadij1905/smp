import type { CollectionConfig } from 'payload'
import { LIBRARY, STATES } from '../lib/library'

// State-wise reference data shown in the e-Library (minimum wages, PT slabs, LWF rates and so on).
export const LibraryEntries: CollectionConfig = {
  slug: 'library-entries',
  labels: { singular: 'e-Library entry', plural: 'e-Library' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'section', 'state', 'effectiveFrom', '_status'],
    description: 'Each entry appears on its e-Library page, filtered by state. Check figures against the official notification before publishing.',
  },
  defaultSort: '-effectiveFrom',
  versions: { drafts: true },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true, admin: { description: 'For example "Minimum wages from 1 October 2026"' } },
    { name: 'section', type: 'select', required: true, index: true, options: LIBRARY.map((l) => ({ label: l.title, value: l.slug })) },
    { name: 'state', type: 'select', required: true, index: true, options: STATES.map((s) => ({ label: s, value: s })) },
    { name: 'effectiveFrom', type: 'date', admin: { description: 'Date the rates or rules take effect' } },
    { name: 'summary', type: 'textarea', required: true, admin: { description: 'Short summary shown in the list' } },
    { name: 'details', type: 'richText', admin: { description: 'Rates, slabs or dates. Tables can be pasted in.' } },
    { name: 'sourceUrl', type: 'text', admin: { description: 'Link to the official notification' } },
    { name: 'download', type: 'relationship', relationTo: 'downloads', admin: { description: 'Optional file from Downloads (for example the notification PDF)' } },
  ],
}
