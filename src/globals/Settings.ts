import type { GlobalConfig } from 'payload'

export const Settings: GlobalConfig = {
  admin: { group: 'Settings' },
  slug: 'settings',
  label: 'Contact settings',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    { name: 'phones', type: 'array', fields: [{ name: 'number', type: 'text', required: true }] },
    { name: 'email', type: 'email', required: true, defaultValue: 'sales@amitozconsultants.com' },
    {
      name: 'enquiryRecipient',
      type: 'email',
      admin: { description: 'Where website enquiries are emailed (defaults to the email above)' },
    },
    { name: 'address', type: 'textarea' },
    { name: 'branches', type: 'text', admin: { description: 'e.g. "Gurugram"' } },
    { name: 'mapUrl', type: 'text', admin: { description: 'Google Maps link for the address' } },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'linkedin', type: 'text' },
        { name: 'youtube', type: 'text' },
        { name: 'instagram', type: 'text' },
        { name: 'facebook', type: 'text' },
        { name: 'x', type: 'text', label: 'X / Twitter' },
      ],
    },
    {
      name: 'presence',
      label: 'Presence across India',
      type: 'array',
      admin: { description: 'Regions and states shown on the Homepage and About page. Leave empty for the original list.' },
      fields: [{ name: 'region', type: 'text', required: true }, { name: 'states', type: 'text' }],
    },
    { name: 'whatsapp', type: 'text', admin: { description: 'Number with country code, digits only, e.g. 919217690608' } },
  ],
}
