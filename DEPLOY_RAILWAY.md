# Deploy Saldo to Railway

You have two paths. **CLI is faster (3 min)**, GitHub gives you auto-deploy on every push.

---

## Path A — Railway CLI (fastest, no GitHub needed)

```bash
# 1. install the CLI (once)
brew install railway          # macOS
# or:  npm i -g @railway/cli

# 2. log in (opens browser)
cd ~/Documents/Saldo
railway login

# 3. create a new project & link this folder to it
railway init
# pick a project name like "saldo-landing"

# 4. set your environment variables
railway variables --set "RESEND_API_KEY=re_xxxxxxxxxxxx"
railway variables --set "WELCOME_FROM_EMAIL=Saldo <onboarding@resend.dev>"
# (use the @resend.dev address for instant testing; verify your real domain in Resend later)

# 5. deploy
railway up

# 6. give it a public URL
railway domain
# returns something like https://saldo-landing-production.up.railway.app
```

That's it. The site is live and the form will send a welcome email via Resend.

---

## Path B — GitHub auto-deploy

1. **Push this folder to a new GitHub repo.**
   ```bash
   cd ~/Documents/Saldo
   git init
   git add . && git commit -m "init saldo landing"
   gh repo create saldo-landing --public --source=. --push
   # (or create the repo manually on github.com and push)
   ```

2. **Connect Railway to the repo.**
   - Go to https://railway.app/new
   - Click **Deploy from GitHub repo** → pick `saldo-landing`
   - Railway detects the Node app from `package.json` + `railway.json` automatically

3. **Add environment variables.** In the Railway project → Settings → Variables:

   | Key | Value |
   |---|---|
   | `RESEND_API_KEY` | `re_xxxxxxxxxxxx` (from resend.com → API Keys) |
   | `WELCOME_FROM_EMAIL` | `Saldo <onboarding@resend.dev>` (start with this; swap to your verified domain later) |
   | `WELCOME_REPLY_TO` | *(optional)* `hello@trysaldo.com` |
   | `WAITLIST_WEBHOOK_URL` | *(optional)* Airtable/Notion/Slack webhook to fan-out leads |

4. **Generate a domain.** Project → Settings → Networking → **Generate Domain** (or attach your own).

Every push to `main` redeploys automatically.

---

## Then: verify a real sending domain in Resend

The `@resend.dev` sender works for testing but inboxes will mark it as untrusted at scale. To send from `hello@trysaldo.com`:

1. In Resend → Domains → **Add Domain** → enter `trysaldo.com`
2. Resend gives you 3 DNS records (SPF, DKIM, MX)
3. Add them at your domain registrar (Namecheap, Cloudflare, etc.)
4. Wait ~10 min, click **Verify** in Resend
5. Update the `WELCOME_FROM_EMAIL` variable in Railway to `Saldo <hello@trysaldo.com>`

Inbox deliverability jumps dramatically once DKIM + SPF are green.

---

## Quick checks after deploy

```bash
# health
curl https://your-railway-url.up.railway.app/healthz
# → {"ok":true,"resend":true,"ts":"..."}

# form submission (sends a real welcome email to the address)
curl -X POST https://your-railway-url.up.railway.app/api/early-access \
  -H "Content-Type: application/json" \
  -d '{"name":"Maya","email":"YOUR_EMAIL@example.com"}'
# → {"ok":true}
```

If `/healthz` returns `"resend":false`, your `RESEND_API_KEY` env var isn't being read — recheck Railway → Variables and redeploy.

---

## Costs

Railway's free tier ($5/mo credit, no card required) easily covers a landing page like this — expect ~$0.10–0.30/mo of compute. Resend's free tier is 3,000 emails/month, more than enough for an early-access list.
