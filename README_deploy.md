# Saldo — Deploy notes

## What's in this folder

```
Saldo/
├── index.html                    ← the landing page
├── api/early-access.js           ← serverless function (Resend welcome email)
├── package.json                  ← deps for the function (resend)
├── Product/                      ← all generated visuals
├── brand_knowledge.md            ← source of truth for voice / brand / positioning
├── social_bios.md                ← Instagram & TikTok bios + first-9 grid
├── app_site_builder_skill/       ← unzipped skill source
└── app_site_builder.skill        ← installable .skill (presented separately in chat)
```

## 5-minute deploy (Vercel)

1. Push this folder to a GitHub repo (or use `vercel` CLI from this folder directly).
2. In Vercel → Import the repo → keep the defaults (it detects Node API routes in `/api`).
3. Add env vars in Vercel → Project → Settings → Environment Variables:

   | Key | Value |
   |---|---|
   | `RESEND_API_KEY` | `re_...` from resend.com → API Keys |
   | `WELCOME_FROM_EMAIL` | `Saldo <hello@trysaldo.com>` (your verified Resend domain) |
   | `WELCOME_REPLY_TO` | `hello@trysaldo.com` (optional) |
   | `WAITLIST_WEBHOOK_URL` | optional — Airtable / Notion / Slack webhook to fan-out leads |

4. Wire your domain in Vercel → Domains. Add Resend DNS records (SPF + DKIM) per their setup wizard so welcome emails actually land in inboxes.
5. Deploy. Done.

## Netlify alternative

`api/early-access.js` is portable. For Netlify, move it to `netlify/functions/early-access.js` (or set up Netlify's `_redirects` rule to map `/api/early-access` to your function). Env vars are set in Site Settings → Build & Deploy → Environment.

## How the form works (sanity check)

- Modal opens → user submits name + email.
- Browser does `POST /api/early-access` with `{ name, email }`.
- Server validates → calls `resend.emails.send(...)` with the welcome template.
- Optional webhook fans out to your CRM.
- Returns `200 { ok: true }` → page shows a calm toast: `check your inbox, [name] — we've sent you a note.`

## When you edit later

Re-read `brand_knowledge.md` § 13 — the unbreakable rules. The biggest mistake will be expanding the lime past ~5% of any composition, or adding shame-coded copy. Don't do it.

If you want to rebuild the site from scratch, install `app_site_builder.skill` and ask Claude to "rebuild the landing page" — it will re-read `brand_knowledge.md`, re-inventory `Product/`, and iterate against the 12-dimension QA rubric until every score ≥ 8.

## Local preview without deploying

The HTML works as a static file open straight from your filesystem — but the form will fail because there's no backend. To preview the full flow locally:

```bash
npm install
npx vercel dev
```

Open `http://localhost:3000` and the form will hit your local serverless function.
