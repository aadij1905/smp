# Deploying the website on Vercel

| Piece | Where it runs | Cost while testing |
|---|---|---|
| Website, `/admin` panel and API | Vercel, Mumbai region (`vercel.json`) | Hobby, free |
| Database | Turso (hosted SQLite) | Free plan |
| Uploaded images and PDFs | Vercel Blob | Free on Hobby (1 GB) |
| Circular scraper, 1st and 16th of each month | GitHub Actions calls the site | Free |
| OTP and enquiry emails | Your mailbox over SMTP | Gmail free / Workspace ₹99 a month |

There is no separate backend: Payload runs inside the Next.js app, so Vercel runs the site, the admin panel and the API together.

Vercel Hobby is for personal, non-commercial use. Use it for testing, and switch to Pro (Settings → Billing → Upgrade) before the site goes public. Nothing else changes when you upgrade.

The outreach engine is a separate app with its own setup; see `../outreach/README.md`.

## 1. Code on GitHub

The website repository is https://github.com/aadij1905/smp. Push the `web` folder as the repository root, so `.github/` and `vercel.json` sit at the top. `.gitignore` keeps `.env`, `*.db`, `media/` and `downloads/` out of git.

## 2. Create the Turso database

```bash
brew install tursodatabase/tap/turso
turso auth signup
turso db locations                     # pick the one closest to India
turso db create smp --location <code>
turso db show smp --url                # → DATABASE_URL (libsql://...)
turso db tokens create smp             # → DATABASE_AUTH_TOKEN
```

## 3. Create the Vercel project

1. On https://vercel.com, sign in with GitHub, then **Add New → Project** and import `aadij1905/smp`. The framework is detected as Next.js. Leave the build settings alone: the `vercel-build` script runs the database migrations and then builds.
2. Before the first deploy, open **Environment Variables** and add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | the `libsql://...` URL from step 2 |
| `DATABASE_AUTH_TOKEN` | the token from step 2 |
| `PAYLOAD_SECRET` | output of `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` (use the `*.vercel.app` URL until the domain is connected) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | the mailbox (README → Sending OTPs and enquiry emails through Gmail) |
| `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_SECRET` | README → Google Sheets setup |
| `CRON_SECRET` | another `openssl rand -hex 32` |
| `OUTREACH_URL` | optional, the outreach admin URL |

3. **Storage → Create → Blob**, then connect the store to this project. Vercel adds `BLOB_READ_WRITE_TOKEN` on its own.
4. **Deploy**. The first build creates every table in Turso.

## 4. Create the admin user, right away

Open `https://<your-project>.vercel.app/admin` and create the first user. Until you do, whoever opens the page first becomes the admin.

## 5. Load the starter content (from your laptop, once)

The seed uploads the images in `seed/` and `public/images/` to Blob and creates the services, contact settings and sample insights in Turso. In the `web` folder:

```bash
export DATABASE_URL='libsql://...' DATABASE_AUTH_TOKEN='...' BLOB_READ_WRITE_TOKEN='vercel_blob_rw_...'
npm run seed && npm run seed:hero && npm run seed:insights
```

Copy `BLOB_READ_WRITE_TOKEN` from Vercel → Storage → your Blob store → `.env.local` tab. Never run `npm run dev` with these variables set: dev mode changes the schema directly and later confuses `payload migrate`.

## 6. Connect the domain

Vercel → Settings → **Domains** → add `yourdomain.com` and `www.yourdomain.com`, then add the DNS records Vercel shows at your domain provider. HTTPS is set up automatically. Change `NEXT_PUBLIC_SITE_URL` to the real domain and redeploy (Deployments → ⋯ → Redeploy).

## 7. Circular updates and email DNS

- **Circulars:** GitHub → aadij1905/smp → Settings → Secrets and variables → Actions → add `SITE_URL` = `https://yourdomain.com` and `CRON_SECRET` = the same value as in Vercel. Test with Actions → Regulatory updates → Run workflow.
- **Email DNS:** add SPF, DKIM and DMARC for the sending mailbox (README → Sending OTPs and enquiry emails through Gmail). Without them OTPs land in spam.

## Shipping changes

`git push` to `main`. Vercel builds, runs any new migrations and goes live in a few minutes. A bad deploy rolls back from Deployments → ⋯ → **Instant Rollback**.

If you changed a collection or field, run `npm run payload migrate:create` locally and commit the new migration before pushing.

## Backups

- **Database:** Turso's free plan keeps 1 day of restore points. For your own copy, run `turso db shell smp .dump > smp-$(date +%F).sql` now and then and keep the file somewhere safe.
- **Files:** stay in Vercel Blob until deleted from the admin panel.

## Notes

- Uploads go straight from the browser to Blob, so files over Vercel's 4.5 MB request limit still upload.
- Files are still served through `/api/<collection>/file/...`, so OTP-only downloads keep their check. Blob file names get a random suffix, so the raw Blob link can't be guessed.
- Locally, leave `DATABASE_AUTH_TOKEN` and `BLOB_READ_WRITE_TOKEN` empty: the site uses `amitoz.db` and saves files to `media/` and `downloads/`, as before.
- `Dockerfile` and `docker-compose.yml` are the Payload template's and aren't used.
