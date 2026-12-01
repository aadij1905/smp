import type { GlobalConfig } from 'payload'

export const Homepage: GlobalConfig = {
  admin: { group: 'Settings' },
  slug: 'homepage',
  label: 'Homepage',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    {
      name: 'heroImages',
      label: 'Hero slideshow images',
      type: 'array',
      admin: { description: 'Shown behind the homepage headline, changing every few seconds. Drag to reorder. Leave empty to use the built-in photos.' },
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
  ],
}
