import { APIError, getFieldsToSign, jwtSign, type CollectionBeforeOperationHook, type Endpoint, type PayloadRequest } from 'payload'
import { addSessionToUser, generatePayloadCookie } from 'payload/shared'

// Admin sign-in is Google-only, for accounts in the company's Google Workspace.
// Any @smp.net.in account can sign in; its admin user is created on first sign-in.
// To remove someone, suspend or delete their Workspace account (and their user here).
// Without GOOGLE_CLIENT_ID/SECRET (local dev) the normal password login is used instead.
const DOMAIN = 'smp.net.in'
const site = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const callbackURL = () => `${site()}/api/users/google/callback`
const fail = (msg: string) => Response.redirect(`${site()}/admin/login?error=${encodeURIComponent(msg)}`, 302)

export const googleEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

const start: Endpoint = {
  path: '/google',
  method: 'get',
  handler: () => {
    if (!googleEnabled()) return fail('Google sign-in is not set up')
    const state = crypto.randomUUID()
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    url.search = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: callbackURL(),
      response_type: 'code',
      scope: 'openid email',
      state,
      hd: DOMAIN, // Google shows only accounts from this Workspace
      prompt: 'select_account',
    }).toString()
    return new Response(null, {
      status: 302,
      headers: {
        Location: url.toString(),
        // CSRF guard: the callback must carry the same state Google got.
        'Set-Cookie': `g_state=${state}; Path=/api/users/google; HttpOnly; SameSite=Lax; Max-Age=600${site().startsWith('https') ? '; Secure' : ''}`,
      },
    })
  },
}

const callback: Endpoint = {
  path: '/google/callback',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    if (!googleEnabled()) return fail('Google sign-in is not set up')
    const params = new URL(req.url!).searchParams
    const code = params.get('code')
    const cookieState = req.headers.get('cookie')?.match(/(?:^|;\s*)g_state=([^;]+)/)?.[1]
    if (!code || !cookieState || params.get('state') !== cookieState) return fail('Google sign-in failed, try again')

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: callbackURL(),
        grant_type: 'authorization_code',
      }),
    })
    if (!tokenRes.ok) return fail('Google sign-in failed, try again')
    const { access_token } = (await tokenRes.json()) as { access_token: string }
    const info = (await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    }).then((r) => r.json())) as { email?: string; email_verified?: boolean; hd?: string }
    if (!info.email || !info.email_verified) return fail('Google did not confirm this email')
    // hd is set by Google only for Workspace accounts; the hd URL parameter alone can be edited by the visitor.
    if (info.hd !== DOMAIN) return fail(`Use your @${DOMAIN} Google Workspace account`)

    const { payload } = req
    const collectionConfig = payload.collections.users.config
    const { docs } = await payload.find({ collection: 'users', where: { email: { equals: info.email.toLowerCase() } }, limit: 1, req })
    const user = (docs[0] ??
      (await payload.create({
        collection: 'users',
        data: { email: info.email.toLowerCase(), password: crypto.randomUUID() + crypto.randomUUID() },
        context: { google: true },
        req,
      }))) as any

    const { sid } = await addSessionToUser({ collectionConfig, payload, req, user })
    const { token } = await jwtSign({
      fieldsToSign: getFieldsToSign({ collectionConfig, email: user.email, sid, user }),
      secret: payload.secret,
      tokenExpiration: collectionConfig.auth.tokenExpiration,
    })
    const headers = new Headers({ Location: `${site()}/admin` })
    headers.append('Set-Cookie', generatePayloadCookie({ collectionAuthConfig: collectionConfig.auth, cookiePrefix: payload.config.cookiePrefix, token }) as string)
    headers.append('Set-Cookie', 'g_state=; Path=/api/users/google; Max-Age=0')
    return new Response(null, { status: 302, headers })
  },
}

export const googleEndpoints = [start, callback]

/** Users beforeOperation: once Google is set up, block password login, password reset and
 *  self sign-up (create-first-user), so Google Workspace is the only way into the admin. */
export const googleOnly: CollectionBeforeOperationHook = ({ operation, req, context, args }) => {
  if (!googleEnabled()) return args
  const blocked =
    ['login', 'forgotPassword', 'resetPassword'].includes(operation) ||
    (operation === 'create' && !req.user && !context?.google)
  if (blocked) throw new APIError(`Sign in with your @${DOMAIN} Google account`, 403)
  return args
}
