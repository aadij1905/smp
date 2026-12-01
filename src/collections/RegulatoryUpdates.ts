import type { CollectionConfig } from 'payload'

// Circulars picked up from official sources by `npm run updates`. Only "relevant" ones show on the Insights page.
export const RegulatoryUpdates: CollectionConfig = {
  slug: 'regulatory-updates',
  labels: { singular: 'Regulatory update', plural: 'Regulatory updates' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'source', 'date', 'status', 'insight'],
    description: 'Fetched automatically from official sources. Set a row to "Relevant" to show it on the Insights page, or "Not relevant" to hide it.',
    // Rows recorded on a source's first run only mark what already existed; keep them out of the admin list.
    baseFilter: () => ({ status: { not_equals: 'baseline' } }),
  },
  defaultSort: '-date',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'source',
      type: 'select',
      required: true,
      options: [
        { label: 'ESIC', value: 'esic' },
        { label: 'EPFO', value: 'epfo' },
      ],
    },
    { name: 'url', type: 'text', required: true, unique: true, index: true, admin: { description: 'Link to the official document' } },
    { name: 'date', type: 'date', admin: { description: 'Date given by the source, or the date it was found' } },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'relevant',
      options: [
        { label: 'Relevant (shown on site)', value: 'relevant' },
        { label: 'Not relevant', value: 'not-relevant' },
        { label: 'Existing before first run', value: 'baseline' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'reason', type: 'textarea', admin: { readOnly: true, description: "Why it was hidden, if the title looked internal" } },
    { name: 'insight', type: 'relationship', relationTo: 'insights', admin: { position: 'sidebar', description: 'Optional: an Insight explaining this circular' } },
    { name: 'error', type: 'text', admin: { readOnly: true, description: 'Left from the earlier AI job; no longer written' } },
  ],
}
