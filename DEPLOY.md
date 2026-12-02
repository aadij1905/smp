# Deploying the website on Vercel

| Piece | Where it runs | Cost while testing |
|---|---|---|
| Website, `/admin` panel and API | Vercel, Mumbai region (`vercel.json`) | Hobby, free |
| Database | Turso (hosted SQLite) | Free plan |
| Uploaded images and PDFs | Vercel Blob | Free on Hobby (1 GB) |
| Circular scraper, 1st and 16th of each month | GitHub Actions calls the site | Free |
| Domain `smp.net.in` | Hostinger, domain only (no hosting plan) | From ₹679 a year |
| 4 mailboxes (vibhors@, nandinib@, achals@, info@); admin sign-in; the site sends OTP and enquiry emails from info@ | Google Workspace Business Base | ₹396 a month for 4 |

There is no separate backend: Payload runs inside the Next.js app, so Vercel runs the site, the admin panel and the API together.

Vercel Hobby is for personal, non-commercial use. Use it for testing, and switch to Pro (Settings → Billing → Upgrade) before the site goes public. Nothing else changes when you upgrade.

The outreach engine is a separate app with its own setup; see `../outreach/README.md`.

**Admin sign-in is Google Workspace only.** Once `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are set, `/admin` shows only "Sign in with Google", which accepts only `@smp.net.in` accounts. Password login, password reset and "create first user" are switched off. Any `@smp.net.in` account becomes an admin user on its first sign-in; to remove someone, suspend their Workspace account and delete them under **Users**. Locally (no Google keys) the normal password login still works.

The order below lets you put the site live before Workspace exists. The admin stays locked until the first `@smp.net.in` account signs in, and nobody else can take it over in the meantime.

---

## Part A: put the site live (no mailbox needed)

### A1. Push the code to GitHub

The repository is https://github.com/aadij1905/smp, with the `web` folder as its root. `.gitignore` keeps `.env`, `*.db`, `media/` and `downloads/` out of git.

```bash
cd ~/Downloads/amitoz/web
git add -A && git commit -m "Prepare deploy" && git push
```

### A2. Create the Turso database

```bash
brew install tursodatabase/tap/turso
turso auth signup
turso db locations                     # pick the one closest to India
turso db create smp --location <code>
turso db show smp --url                # → DATABASE_URL (libsql://...)
turso db tokens create smp             # → DATABASE_AUTH_TOKEN
```

### A3. Create the Google sign-in keys

Any Google account works for this step (your Gmail is fine); only the people signing in need `@smp.net.in`.

1. https://console.cloud.google.com → project picker → **New project** → name it `smp-admin` → **Create**, and select it.
2. **APIs & Services → OAuth consent screen** (also called **Google Auth Platform**) → **Get started**:
   - App name `Skill Matrix Partners Admin`, support email = your email.
   - Audience **External**. (Pick **Internal** instead only if you're doing this while signed in as the Workspace admin.)
   - Contact email, accept the policy, **Create**.
3. **Audience → Publish app** → confirm. The app asks only for name and email, so Google doesn't review it. (Skip this if you chose Internal.)
4. **Clients → Create client** (or **Credentials → Create credentials → OAuth client ID**) → type **Web application**, name `smp-web`. Under **Authorized redirect URIs** add:
   - `https://smp.net.in/api/users/google/callback`
   - `http://localhost:3000/api/users/google/callback` (only for testing locally)
5. **Create**, then copy the **Client ID** and **Client secret**.

### A4. Create the Vercel project

1. On https://vercel.com, sign in with GitHub, then **Add New → Project** and import `aadij1905/smp`. The framework is detected as Next.js. Leave the build settings alone: the `vercel-build` script runs the database migrations and then builds.
2. Before clicking Deploy, open **Environment Variables** and add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | the `libsql://...` URL from A2 |
| `DATABASE_AUTH_TOKEN` | the token from A2 |
| `PAYLOAD_SECRET` | output of `openssl rand -hex 32` |
| `CRON_SECRET` | another `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://smp.net.in` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | from A3. Don't skip these: without them the admin falls back to password login and whoever opens `/admin` first becomes the admin |
| `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_SECRET` | optional; README → Google Sheets setup |
| `OUTREACH_URL` | optional, the outreach admin URL |

Leave the `SMTP_*` variables out for now (Part B adds them). Until then the site doesn't send emails; OTP codes and enquiry emails appear in Vercel → your project → **Logs**, and enquiries are still saved in the admin.

3. **Deploy**. The first build creates every table in Turso.
4. **Storage → Create → Blob** → connect it to this project (all environments). Vercel adds `BLOB_READ_WRITE_TOKEN`. Then **Deployments → ⋯ → Redeploy** so the site picks it up.

### A5. Connect smp.net.in (Hostinger)

1. Vercel → your project → **Settings → Domains** → add `smp.net.in`, then add `www.smp.net.in` and let it redirect to `smp.net.in`. Vercel then shows the DNS records it needs.
2. Hostinger → **hPanel → Domains → smp.net.in → DNS / Nameservers → DNS records**:
   - Delete Hostinger's default **A** record for `@` and the **CNAME** for `www` (they point to Hostinger's parking page).
   - Add what Vercel shows. Usually **A**, name `@`, value `76.76.21.21`; and **CNAME**, name `www`, value `cname.vercel-dns.com`. Use exactly what Vercel shows if it differs.
   - If there are any **CAA** records, add **CAA**, name `@`, `0 issue "letsencrypt.org"`, or HTTPS won't be issued.
3. Wait until Vercel shows both domains as **Valid Configuration** (minutes, sometimes a few hours). HTTPS is set up automatically.

The site is now live at https://smp.net.in. `/admin` shows "Sign in with Google" but nobody can get in until Part B.

### A6. Load the starter content (from your laptop, once)

The seed uploads the images in `seed/` and `public/images/` to Blob and creates the services, contact settings and sample insights in Turso. Copy `BLOB_READ_WRITE_TOKEN` from Vercel → Storage → your Blob store → `.env.local` tab, then in the `web` folder:

```bash
export DATABASE_URL='libsql://...' DATABASE_AUTH_TOKEN='...' BLOB_READ_WRITE_TOKEN='vercel_blob_rw_...'
npm run seed && npm run seed:hero && npm run seed:insights
```

Close this terminal afterwards. Never run `npm run dev` with these variables set: dev mode changes the schema directly and later confuses `payload migrate`.

### A7. Turn on circular updates

GitHub → aadij1905/smp → **Settings → Secrets and variables → Actions → New repository secret**:
- `SITE_URL` = `https://smp.net.in`
- `CRON_SECRET` = the same value as in Vercel

Test with **Actions → Regulatory updates → Run workflow**.

---

## Part B: once Google Workspace exists

### B1. Sign up and verify the domain

1. https://workspace.google.com → **Get started** → Business Starter/Base → use the existing domain `smp.net.in` → create the first account (e.g. `vibhors@smp.net.in`, this becomes the Workspace admin).
2. Google asks you to verify the domain with a **TXT** record. In Hostinger DNS add **TXT**, name `@`, value `google-site-verification=...` as shown, then click **Verify** in Google.

### B2. Email DNS records (Hostinger → DNS records)

| Type | Name | Value | Notes |
|---|---|---|---|
| MX | `@` | `smtp.google.com`, priority `1` | Delete Hostinger's default MX records first (`mx1/mx2.hostinger...`) |
| TXT | `@` | `v=spf1 include:_spf.google.com ~all` | If an SPF record already exists, replace it; there must be only one |
| TXT | `google._domainkey` | from admin.google.com → Apps → Google Workspace → Gmail → **Authenticate email** → Generate new record | Then click **Start authentication** there (after ~1 hour) |
| TXT | `_dmarc` | `v=DMARC1; p=none` | |

Leave Vercel's A and CNAME records alone. Without SPF, DKIM and DMARC, OTP emails land in spam.

### B3. Create the mailboxes

admin.google.com → **Directory → Users → Add new user**: `nandinib@`, `achals@`, `info@`.

### B4. Let the site send email from info@

1. Sign in to Google as `info@smp.net.in` → https://myaccount.google.com/security → turn on **2-Step Verification**.
2. https://myaccount.google.com/apppasswords → create one named `website` → copy the 16-character password.
3. In Vercel → **Settings → Environment Variables** add:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `465`
   - `SMTP_USER` = `info@smp.net.in`
   - `SMTP_FROM` = `info@smp.net.in`
   - `SMTP_PASS` = the app password
4. **Deployments → ⋯ → Redeploy**.

If App passwords is missing: admin.google.com → **Security → Authentication → 2-step verification → Allow users to turn on 2-Step Verification**.

### B5. Sign in to the admin

Open https://smp.net.in/admin → **Sign in with Google** → pick your `@smp.net.in` account. Your admin user is created on this first sign-in. Each of the other mailboxes can do the same.

In the admin, open **Settings** and set the contact email and enquiry recipient (e.g. `info@smp.net.in`).

---

## Shipping changes

`git push` to `main`. Vercel builds, runs any new migrations and goes live in a few minutes. A bad deploy rolls back from Deployments → ⋯ → **Instant Rollback**.

If you changed a collection or field, run `npm run payload migrate:create` locally and commit the new migration before pushing.

## Backups

- **Database:** Turso's free plan keeps 1 day of restore points. For your own copy, run `turso db shell smp .dump > smp-$(date +%F).sql` now and then and keep the file somewhere safe.
- **Files:** stay in Vercel Blob until deleted from the admin panel.

## Notes

- Admin sign-in uses `NEXT_PUBLIC_SITE_URL` to build Google's redirect address, so open the admin on that address (`https://smp.net.in/admin`, not the `*.vercel.app` one).
- Uploads go straight from the browser to Blob, so files over Vercel's 4.5 MB request limit still upload.
- Files are still served through `/api/<collection>/file/...`, so OTP-only downloads keep their check. Blob file names get a random suffix, so the raw Blob link can't be guessed.
- Locally, leave `DATABASE_AUTH_TOKEN`, `BLOB_READ_WRITE_TOKEN` and the `GOOGLE_CLIENT_*` keys empty: the site uses `amitoz.db`, saves files to `media/` and `downloads/`, and keeps password login.
- `Dockerfile` and `docker-compose.yml` are the Payload template's and aren't used.
