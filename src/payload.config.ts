import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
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
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Services, Team, Testimonials, Insights, LibraryEntries, RegulatoryUpdates, Downloads, Enquiries, Vendors, Engagements, Verifications, Media, Users],
  globals: [Settings],
  endpoints: [cronUpdates],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
    // WAL lets reads run during a write; busyTimeout waits for a lock instead of failing a form submit instantly.
    wal: true,
    busyTimeout: 5000,
  }),
  // Without SMTP_HOST, Payload logs emails (incl. OTPs) to the console — fine for dev.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'sales@amitozconsultants.com',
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
  plugins: [],
})
