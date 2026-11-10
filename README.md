# Skill Matrix Partners website

Next.js 16 and Payload CMS 3 in one app. The public site lives in `src/app/(frontend)` and the admin panel is at `/admin`.

## Run locally

```bash
cp .env.example .env    # then set PAYLOAD_SECRET
npm install
npm run seed            # services, contact settings, sample download (images in seed/)
npm run seed:insights   # four starter Insight articles, created as drafts to review and publish
npm run dev
```

Open http://localhost:3000/admin and create the first admin user.
In dev, emails (including OTP codes) are printed to the terminal instead of being sent.

## What the admin manages

| Collection | Notes |
|---|---|
| Services | Practice areas and registrations. Draft/publish, ordering, rich-text body. |
| Team | Name, designation, bio, photo, LinkedIn. Draft/publish. |
| Testimonials | You can't publish until "Client has given permission" is ticked. |
| Vlogs & Insights | Title, date, summary, thumbnail, content, optional YouTube link (embedded). |
| e-Library | State-wise reference entries (minimum wages, Professional Tax, LWF, leave and working hours, holidays, compliance calendar). Each has a section, state, effective date, summary, details, official link and optional file. Draft/publish. |
| Regulatory updates | EPFO and ESIC circulars found by `npm run updates`. "Relevant" ones show on the Insights page; change the status to hide or show one. Each links to its AI-written draft article. |
| Downloads | Upload or replace files. Visibility is **Public** or **Email OTP required**. The file URL itself is access-controlled. |
| Client enquiries | Every contact-form submission, with status (new, contacted, converted or closed) and notes. |
| Vendors | Registrations from `/register-vendor`: company, contact, city, coverage, services, GSTIN. Status: new, approved, active or rejected. Each vendor shows its **mapped clients**. |
| Download leads | Emails that requested or verified an OTP. |
| Contact settings (global) | Phones, email, enquiry recipient, address, branch, socials, WhatsApp. |

## Enquiry flow

Each form submission is saved in **Enquiries**, emailed to the enquiry recipient (or the contact email if none is set), and appended to Google Sheets. If the email or Sheets step fails, the error is logged; the enquiry is still saved.

## Client–vendor mapping (Phase 1, manual)

1. A vendor registers at `/register-vendor` and arrives as **New**. A client enquiry arrives from the contact forms as **New**.
2. The admin reviews each one and sets its status: vendors to **Approved** or **Active**, clients to **Approved** or **Converted**.
3. Opening a vendor shows **Suggested clients**; opening a client shows **Suggested vendors**. Both are ranked by shared services, plus whether the location matches (city, NCR, aliases such as Gurgaon/Gurugram, and the vendor's states served). Click **Map** to create the mapping.
4. A mapping can only be created when both sides are approved. This is enforced on the server, and duplicate active mappings are refused.
5. Each mapping is an **Engagement** (Leads → Client–vendor mappings) with its own status: proposed, in progress, completed or cancelled. The Phase 2 documents, invoices and payments will attach to it.

Matching logic: `src/lib/matching.ts`, with tests in `tests/int/matching.int.spec.ts`.
The Phase 2 aggregator plan is in [docs/PHASE-2-AGGREGATOR.md](docs/PHASE-2-AGGREGATOR.md).

## Regulatory updates and AI drafts

`npm run updates` does this once per run:

1. Reads the circular lists on [esic.gov.in/circulars](https://esic.gov.in/circulars) and [epfo.gov.in/circulars](https://www.epfo.gov.in/circulars/). labour.gov.in and pib.gov.in block automated access, so they are not read.
2. Skips circulars it has already seen. On a source's first run it only looks at circulars from the last 14 days and marks the older ones as seen.
3. Asks Claude which of the new circulars matter to employers. Internal office orders, recruitment and similar items are saved as "Not relevant" and stay off the site.
4. For each relevant circular, sends the PDF to Claude, which writes a short explainer (what changed, who it affects, what to do, key dates). It is saved as a **draft** Insight, and an email with links goes to the enquiry recipient.
5. Relevant circulars appear under "Latest circulars from official sources" on `/insights`, linked to the official PDF. Once you publish a draft, a "Read our explainer" link appears next to it.

Nothing is ever published automatically. Check every draft against the circular before you publish it.

Setup: set `ANTHROPIC_API_KEY` in `.env` (create one at https://platform.claude.com). Each run checks at most 30 circulars, so cost stays small; most days only a few are new.

### Running it daily with GitHub Actions

`.github/workflows/regulatory-updates.yml` runs every day at 07:00 IST. It calls `POST /api/cron/updates` on the live site, which runs the same job on the server, so the site's own database is updated. The workflow fails (and GitHub emails you) if the job fails.

1. On the server, set `CRON_SECRET` to a long random string (`openssl rand -hex 32`) and `ANTHROPIC_API_KEY`.
2. In GitHub, go to **Settings → Secrets and variables → Actions** and add two repository secrets: `SITE_URL` (for example `https://skillmatrixpartners.com`, no trailing slash) and `CRON_SECRET` (the same value as on the server).
3. To test it, open **Actions → Regulatory updates → Run workflow**.

Without the right secret the endpoint answers 404. GitHub can start scheduled runs a few minutes late, and in a public repository it pauses schedules after 60 days without commits (re-enable with one click). The `.github` folder must sit at the root of the repository, so push the `web` folder as the repository root, or move `.github` up if the repository root is the folder above.

Without GitHub, a server cron entry does the same job:

```bash
0 7 * * * cd /path/to/web && npm run updates >> updates.log 2>&1
```

If the API call fails, nothing from that run is saved and the same circulars are retried next time. If a source changes its page layout, the log says "no circulars found"; the parsers are in `src/lib/regulatory/sources.ts`. A run can take several minutes, so host the site somewhere without a short request timeout (a VPS, Railway or Render); Vercel's function time limits are likely too short.

## Cold outreach

The outreach engine is a separate app in `../outreach` (its own repository, database, admin login and subdomain) so its Google tokens and mailbox passwords never sit next to the public site, and its constant writes never lock the site's database. Both admins share the same theme: `src/app/(payload)/custom.scss` is copied verbatim into the outreach app, so copy it across when you change it. Set `OUTREACH_URL` to show an **Outreach** button on this admin's dashboard.

## OTP flow (downloads)

The visitor enters their email and gets a 6-digit code. Codes expire after 10 minutes, a new code can be requested after 60 seconds, and 5 wrong attempts lock the code (the visitor must request a new one). A successful check sets a signed, httpOnly cookie valid for 30 days that unlocks OTP-only files. The verified lead is also added to the Sheet with `type = download-lead`.

## Google Sheets setup (≈5 minutes)

1. Create a Google Sheet and add the header row: `at | type | name | email | phone | company | city | industry | preferred contact | service | message | page | states | experience | gstin | website`
2. Open **Extensions → Apps Script**, paste the script below, and replace `CHANGE_ME` with any secret string.
3. Go to **Deploy → New deployment → Web app**: set *Execute as* to **Me** and *Who has access* to **Anyone**. Copy the URL.
4. In `.env`, set `GOOGLE_SHEET_WEBHOOK_URL=<that URL>` and `GOOGLE_SHEET_SECRET=CHANGE_ME`.

```js
const SECRET = 'CHANGE_ME'
function doPost(e) {
  const d = JSON.parse(e.postData.contents)
  if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden')
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
  const cols = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
  // A leading ' stops visitor input like "=IMPORTXML(...)" being run as a formula.
  const safe = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v)
  sheet.appendRow(cols.map((c) => safe(d[String(c).trim().toLowerCase()] ?? '')))
  return ContentService.createTextOutput('ok')
}
```

From there you can automate outreach with Apps Script triggers, Zapier/Make, or a mail-merge add-on.

## Deploying

Step-by-step server setup for this site and the outreach app: [DEPLOY.md](DEPLOY.md).

In development, Payload syncs the database schema automatically. If a change would drop data, it waits for a yes/no answer in the terminal, and the dev server appears to hang until you answer. Production uses migrations: after a schema change run `npm run payload migrate:create` and commit the files; the deploy runs `npm run payload migrate`.

## Replace before launch

- `public/logo.svg` is a placeholder "SM" monogram. Replace it with the real Skill Matrix Partners logo (SVG or transparent PNG; update the paths if PNG).
- The contact email is still sales@amitozconsultants.com. Change it in Contact settings once the new domain is ready.
- Social links, team profiles, testimonials and insights: add them in the admin.

### Sending OTPs and enquiry emails through Gmail

1. Use a Google Workspace mailbox for `sales@amitozconsultants.com` (a plain @gmail.com works too, but mail then comes from that gmail address).
2. On that account turn on 2-Step Verification, then create an App Password at https://myaccount.google.com/apppasswords.
3. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=sales@amitozconsultants.com`, `SMTP_PASS=<app password>`, `SMTP_FROM=sales@amitozconsultants.com`.
4. In DNS add SPF (`v=spf1 include:_spf.google.com ~all`), turn on DKIM in Admin console → Apps → Gmail → Authenticate email, and add a DMARC record (`v=DMARC1; p=none; rua=mailto:sales@amitozconsultants.com`). Without these, OTPs land in spam.

Limits: about 2,000 messages a day for Workspace and 500 for a free Gmail account. Past that, switch the same `SMTP_*` variables to a transactional provider (Brevo, Resend, Amazon SES) with no code change.

## Legal pages

`/privacy` (DPDP Act 2023) and `/terms` are plain pages in `src/app/(frontend)`. Forms link to both. Before launch, put the Grievance Officer's name in the privacy page and have a lawyer review both.
