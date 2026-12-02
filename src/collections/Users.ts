import type { CollectionConfig } from 'payload'
import { googleEndpoints, googleOnly } from '../lib/googleAuth'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { group: 'Admin',
    useAsTitle: 'email',
  },
  auth: true,
  hooks: { beforeOperation: [googleOnly] },
  endpoints: googleEndpoints, // /api/users/google and /api/users/google/callback
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
}
