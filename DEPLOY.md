# Deploying the website and the outreach engine

Two apps, one Ubuntu server:

| App | Repo folder | URL | Port | Database |
|---|---|---|---|---|
| Website + website admin | `web` | `https://yourdomain.com` (admin at `/admin`) | 3000 | `~/web/amitoz.db` |
| Outreach engine | `outreach` | `https://outreach.yourdomain.com` | 3001 | `~/outreach/outreach.db` |

Each database is a SQLite file on the server's disk, next to its app. Uploaded files live beside them (`web/media`, `web/downloads`, `outreach/media`). Caddy sits in front, terminates HTTPS and routes each domain to its port. pm2 keeps both apps running and restarts them after a crash or reboot.

Replace `yourdomain.com` everywhere below with the real domain.

## 1. Push both apps to GitHub (on your Mac)

Two private repositories, each folder as its own repository root (the website's `.github/workflows` must be at its root).

```bash
cd ~/Downloads/amitoz/web
git add -A && git commit -m "Website" && gh repo create skillmatrix-web --private --source=. --push

cd ~/Downloads/amitoz/outreach
git add -A && git commit -m "Outreach engine" && gh repo create skillmatrix-outreach --private --source=. --push
```

`.gitignore` keeps `.env`, `*.db`, `media/` and `downloads/` out of git. `seed/` (images the seed script uploads) is committed.

## 2. Create the server

- Ubuntu 24.04, **2 GB RAM minimum (4 GB is comfortable)**, in India: AWS Lightsail Mumbai or DigitalOcean Bangalore.
- Add your SSH key when creating it.
- At your DNS provider add three **A records** pointing to the server's IP: `@`, `www`, `outreach`.

## 3. Install the tools (as root)

```bash
ssh root@YOUR_SERVER_IP

# 2 GB swap: next build needs more memory than a 2 GB box has
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab

curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs git sqlite3 caddy
npm i -g pm2

# firewall: SSH and web only (the apps' ports stay private behind Caddy)
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

adduser --disabled-password --gecos "" app
```

## 4. Get the code (as `app`)

```bash
su - app
gh auth login            # or add a deploy key; any way that lets git clone the private repos
git clone https://github.com/YOU/skillmatrix-web.git web
git clone https://github.com/YOU/skillmatrix-outreach.git outreach
```

## 5. Website: `.env`, database, build, start

```bash
cd ~/web && npm ci
cp .env.example .env && nano .env
```

| Variable | Value |
|---|---|
| `DATABASE_URL` | `file:./amitoz.db` |
| `PAYLOAD_SECRET` | output of `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` |
| `SMTP_*` | the real mailbox (see README → Sending OTPs through Gmail) |
| `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_SECRET` | from README → Google Sheets setup |
| `ANTHROPIC_API_KEY` | for regulatory updates |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `OUTREACH_URL` | `https://outreach.yourdomain.com/admin` |

```bash
npm run payload migrate        # creates amitoz.db with every table
npm run seed                   # services, contact settings, sample download
npm run seed:insights          # four draft insights
npm run build
pm2 start npm --name web -- start
```

## 6. Outreach: `.env`, database, build, start

```bash
cd ~/outreach && npm ci
cp .env.example .env && nano .env
```

| Variable | Value |
|---|---|
| `DATABASE_URL` | `file:./outreach.db` |
| `PAYLOAD_SECRET` | a **different** `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://outreach.yourdomain.com` |
| `ANTHROPIC_API_KEY` | Claude key (can be the same as the website's, or a separate one to track cost) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth web client (step 9) |
| `PLACES_API_KEY` | Google Places API (New) key |
| `MAILBOX_PASSWORD_*` | one per mailbox you add in Outreach settings |
| `SMTP_*` | optional, only for the admin "Forgot password" email |
| `CRON_SECRET`, `OUTREACH_SCHEDULER` | leave empty: the scheduler runs inside the app |

```bash
npm run payload migrate        # creates outreach.db
npm run build
pm2 start npm --name outreach -- start     # listens on 3001
```

Make both survive reboots:

```bash
pm2 save
exit                                            # back to root
pm2 startup systemd -u app --hp /home/app
```

## 7. HTTPS with Caddy (as root)

`nano /etc/caddy/Caddyfile`, replace everything with:

```
yourdomain.com {
    reverse_proxy localhost:3000
}

www.yourdomain.com {
    redir https://yourdomain.com{uri} permanent
}

outreach.yourdomain.com {
    reverse_proxy localhost:3001
}
```

```bash
systemctl reload caddy
```

Caddy fetches the certificates by itself within a minute (DNS from step 2 must already point here).

## 8. Create the admin users, right away

Open both and create the first user on each. Until you do, whoever opens the page first becomes the admin.

- `https://yourdomain.com/admin`: content editors.
- `https://outreach.yourdomain.com/admin`: sales team. Separate logins; a website admin can't see outreach and the other way round.

## 9. Connect the outside services

**Google (outreach):** at https://console.cloud.google.com, signed in as the Google Workspace admin:
1. Create a project (e.g. "SMP Outreach").
2. APIs & Services → Library: enable **Gmail API**, **Google Sheets API**, **Google Drive API**, **Places API (New)**.
3. OAuth consent screen (Google Auth Platform → Branding / Audience): app name, support email, authorised domain `yourdomain.com`. Audience **Internal**. Internal needs no Google verification and its tokens don't expire. It requires the connecting account to be in your Workspace. With a plain @gmail.com account you must pick External; while it stays in "Testing", add yourself as a test user, and Google expires the connection every 7 days. Publishing it needs Google's verification and a paid security assessment, because the app asks for restricted Gmail scopes.
4. Data access (scopes): `userinfo.email`, `spreadsheets`, `drive.readonly`, `gmail.send`, `gmail.compose`, `gmail.readonly`. The app requests these itself; listing them here just shows them on the consent screen.
5. Clients → Create client → **Web application**. Authorised redirect URIs: `https://outreach.yourdomain.com/api/outreach/google/callback` (and `http://localhost:3001/api/outreach/google/callback` for local dev). Copy the client ID and secret into `~/outreach/.env` as `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
6. Credentials → Create credentials → **API key**, restrict it to Places API (New) → `PLACES_API_KEY` in `~/outreach/.env`. Places needs billing enabled on the project.
7. `pm2 restart outreach`, then in the outreach admin → Outreach profile & settings → **Connect Google**, sign in with the mailbox that will send, and allow everything. The card then shows the connected address.

**Mailboxes (outreach):** add them under Outreach profile & settings → Mailboxes, put each password in `~/outreach/.env` under the env var name you chose, then `pm2 restart outreach`. Send cold email from a lookalike domain with SPF, DKIM and DMARC, never from the main domain.

**Daily regulatory updates (website):** GitHub → skillmatrix-web → Settings → Secrets and variables → Actions → add `SITE_URL` = `https://yourdomain.com` and `CRON_SECRET` = the website's value. Test with Actions → Regulatory updates → Run workflow.

**Email DNS (website):** SPF, DKIM, DMARC for the sending mailbox (README → Sending OTPs and enquiry emails through Gmail). Without them OTPs land in spam.

## 10. Daily backups (as `app`)

`crontab -e` and add:

```
0 2 * * * mkdir -p ~/backups && cd ~/web && sqlite3 amitoz.db ".backup $HOME/backups/web-$(date +\%F).db" && tar czf ~/backups/web-files-$(date +\%F).tgz media downloads && cd ~/outreach && sqlite3 outreach.db ".backup $HOME/backups/outreach-$(date +\%F).db" && tar czf ~/backups/outreach-files-$(date +\%F).tgz media .env ../web/.env && find ~/backups -mtime +14 -delete
```

Use `sqlite3 .backup`, never a plain copy of the `.db` file: recent writes sit in the `-wal` file. Copy `~/backups` off the server regularly (S3, Google Drive or your laptop); a backup on the same disk doesn't survive the server dying. The backup includes both `.env` files, so keep that copy private.

## 11. Shipping changes later

Website:

```bash
cd ~/web && git pull && npm ci && npm run payload migrate && npm run build && pm2 restart web
```

Outreach:

```bash
cd ~/outreach && git pull && npm ci && npm run payload migrate && npm run build && pm2 restart outreach
```

If you changed a collection or field locally, run `npm run payload migrate:create` in that app and commit the new migration before pushing. On a 2 GB server, build one app at a time.

## Checking on things

```bash
pm2 status                    # both should be "online"
pm2 logs web --lines 100
pm2 logs outreach --lines 100
```

## Notes

- `Dockerfile` and `docker-compose.yml` are the Payload template's and aren't used by this setup.
- Vercel won't work for either app: the disk is wiped on deploy, the outreach scheduler needs a long-running server, and the regulatory job runs for minutes.
- If you ever run more than one outreach server, set `OUTREACH_SCHEDULER=off` and call `POST /api/outreach/tick` from cron with `Authorization: Bearer $CRON_SECRET` every minute, and move both apps to Postgres.
