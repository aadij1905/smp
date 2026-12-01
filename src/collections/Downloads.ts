import type { CollectionConfig, Where } from 'payload'
import { readVerifiedFromHeaders } from '../lib/verified'

export const Downloads: CollectionConfig = {
  slug: 'downloads',
  admin: { group: 'Files', useAsTitle: 'title', defaultColumns: ['title', 'visibility', 'published'] },
  defaultSort: 'order',
  access: {
    // Also guards the file itself (/api/downloads/file/...).
    read: ({ req }): boolean | Where => {
      if (req.user) return true
      if (readVerifiedFromHeaders(req.headers)) return { published: { equals: true } }
      return { and: [{ published: { equals: true } }, { visibility: { equals: 'public' } }] }
    },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    // Some files are OTP-gated, so never let a shared cache keep a copy (Blob storage defaults to public, 1 year).
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'visibility',
      type: 'select',
      required: true,
      defaultValue: 'otp',
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Email OTP required', value: 'otp' },
      ],
    },
    { name: 'published', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
