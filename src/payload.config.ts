import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Services, Team, Testimonials, Insights } from './collections/content'
import { Downloads } from './collections/Downloads'
import { Enquiries } from './collections/Enquiries'
import { Vendors } from './collections/Vendors'
import { Engagements } from './collections/Engagements'
import { Verifications } from './collections/Verifications'
import { RegulatoryUpdates } from './collections/RegulatoryUpdates'
import { LibraryEntries } from './collections/LibraryEntries'
import { Settings } from './globals/Settings'
import { Homepage } from './globals/Homepage'
import { About } from './globals/About'
import { ServiceAreas } from './collections/ServiceAreas'
import { Faqs } from './collections/Faqs'
import { Pages } from './collections/Pages'
import { cronUpdates } from './lib/regulatory/endpoint'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' | Skill Matrix Partners Admin', icons: [{ url: '/logo.svg' }] },
    components: {
      graphics: { Logo: '/components/admin/Brand#Logo', Icon: '/components/admin/Brand#Icon' },
      afterLogin: ['/components/admin/GoogleLogin#GoogleLogin'],
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Services, ServiceAreas, Faqs, Pages, Team, Testimonials, Insights, LibraryEntries, RegulatoryUpdates, Downloads, Enquiries, Vendors, Engagements, Verifications, Media, Users],
  globals: [Settings, Homepage, About],
  endpoints: [cronUpdates],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  // Local dev: DATABASE_URL=file:./amitoz.db. Production (Vercel): a Turso libsql:// URL plus DATABASE_AUTH_TOKEN.
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
      authToken: process.env.DATABASE_AUTH_TOKEN,
    },
    // WAL and busyTimeout only apply to a local file; Turso manages its own locking.
    ...(process.env.DATABASE_URL?.startsWith('file:') && { wal: true, busyTimeout: 5000 }),
  }),
  // Without SMTP_HOST, Payload logs emails (incl. OTPs) to the console — fine for dev.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'info@smp.net.in',
        defaultFromName: 'Skill Matrix Partners',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465, // 465 = implicit TLS; 587 upgrades via STARTTLS
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  sharp,
  plugins: [
    // Files go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (Vercel sets it); without it they stay in media/ and downloads/.
    // Files are still served through /api/<collection>/file/..., so the OTP check on Downloads keeps working.
    // The random suffix keeps the raw Blob URL unguessable; clientUploads lets the browser upload past Vercel's 4.5 MB request limit.
    vercelBlobStorage({
      collections: { media: true, downloads: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true,
      clientUploads: true,
      alwaysInsertFields: true, // same schema with or without the token, so one set of migrations works locally and on Vercel
    }),
  ],
})
