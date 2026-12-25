import type { CollectionConfig, Field } from 'payload'

const isAdmin = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

// Public sees published docs only; logged-in admins see drafts too.
const publishedOrAdmin = ({ req }: { req: { user?: unknown } }) =>
  req.user ? true : { _status: { equals: 'published' } }

const slugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'URL part, e.g. "pf-esi"' },
}

const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 0,
  admin: { position: 'sidebar', description: 'Lower shows first' },
}

const contentDefaults = {
  access: { read: publishedOrAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  versions: { drafts: true },
} satisfies Partial<CollectionConfig>

export const Services: CollectionConfig = {
  slug: 'services',
  ...contentDefaults,
  admin: { group: 'Website', useAsTitle: 'title', defaultColumns: ['title', 'category', '_status'] },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'shortName', type: 'text', admin: { description: 'Abbreviation, e.g. "S&E", "PF & ESI"' } },
    slugField,
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Registrations & Licences', value: 'registrations' },
        { label: 'Managed Services', value: 'managed' },
        { label: 'Audit', value: 'audit' },
        { label: 'Legal', value: 'legal' },
      ],
    },
    { name: 'summary', type: 'textarea', required: true, admin: { description: 'Shown on cards and as the SEO description' } },
    { name: 'body', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    orderField,
  ],
}

export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Team member', plural: 'Partners & Team' },
  ...contentDefaults,
  admin: { group: 'Website', useAsTitle: 'name', defaultColumns: ['name', 'designation', '_status'] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'designation', type: 'text', required: true },
    { name: 'bio', type: 'textarea' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'linkedin', type: 'text' },
    orderField,
  ],
}

export const Clients: CollectionConfig = {
  slug: 'clients',
  ...contentDefaults,
  admin: { group: 'Website', useAsTitle: 'name', defaultColumns: ['name', 'website', '_status'] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'website',
      type: 'text',
      admin: { description: 'Optional, e.g. https://example.com' },
      validate: (value: string | null | undefined) =>
        !value || /^https?:\/\//i.test(value) ? true : 'Start with https://',
    },
    {
      name: 'permissionConfirmed',
      type: 'checkbox',
      label: 'Client has given permission to publish',
      validate: (value: boolean | null | undefined, { data }: { data: Partial<{ _status: string }> }) =>
        data?._status === 'published' && !value
          ? 'Confirm client permission before publishing'
          : true,
    },
    orderField,
  ],
}

export const Insights: CollectionConfig = {
  slug: 'insights',
  labels: { singular: 'Vlog / Insight', plural: 'Vlogs & Insights' },
  ...contentDefaults,
  admin: { group: 'Website', useAsTitle: 'title', defaultColumns: ['title', 'date', '_status'] },
  defaultSort: '-date',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    { name: 'date', type: 'date', required: true, defaultValue: () => new Date().toISOString() },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'thumbnail', type: 'upload', relationTo: 'media' },
    {
      name: 'videoUrl',
      type: 'text',
      admin: { description: 'Optional YouTube link; embedded above the content' },
    },
    { name: 'content', type: 'richText' },
  ],
}
