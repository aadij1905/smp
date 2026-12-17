import type { Field, GlobalConfig } from 'payload'

const text = (name: string, label: string, textarea = false): Field => (textarea ? { name, label, type: 'textarea' } : { name, label, type: 'text' })
const list = (name: string, label: string, fields: Field[]): Field => ({ name, label, type: 'array', fields })
const lines = (name: string, label: string): Field => list(name, label, [{ name: 'text', type: 'text', required: true }])

export const Homepage: GlobalConfig = {
  admin: { group: 'Settings', description: 'All text on the homepage. Empty fields fall back to the original wording.' },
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
    text('headlineStart', 'Headline: first part'),
    text('headlineEmphasis', 'Headline: highlighted part'),
    text('headlineEnd', 'Headline: last part'),
    text('lead', 'Text under the headline', true),
    list('highlights', 'Four boxes under the hero', [
      { name: 'icon', type: 'select', options: ['registration', 'labour', 'payroll', 'legal', 'posh', 'industrial'], defaultValue: 'registration' },
      { name: 'title', type: 'text', required: true },
      { name: 'text', type: 'text' },
    ]),
    text('whyTitle', '"Why us" heading'),
    text('whyText', '"Why us" text', true),
    list('whyPoints', '"Why us" points', [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'text' }]),
    text('servicesTitle', 'Services section heading'),
    text('servicesLead', 'Services section text', true),
    text('challengesTitle', 'Challenges heading'),
    text('challengesLead', 'Challenges text', true),
    lines('challenges', 'Common challenges'),
    lines('solutions', 'How we help'),
    text('presenceTitle', 'Presence heading'),
    text('presenceText', 'Presence text'),
    text('ctaTitle', 'Bottom banner heading'),
    text('ctaText', 'Bottom banner text', true),
  ],
}
