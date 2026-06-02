// =============================================================================
// Saldo — Early Access form handler
// =============================================================================
// Vercel / Netlify serverless function. Catches POST /api/early-access from the
// landing-page modal, stores the lead, and sends the welcome email via Resend.
//
// REQUIRED env vars (set in your deploy platform):
//   RESEND_API_KEY          — from resend.com → API Keys (starts "re_...")
//   WELCOME_FROM_EMAIL      — e.g. "Saldo <hello@trysaldo.com>"
//                             (you must verify this sending domain in Resend first)
//   WELCOME_REPLY_TO        — optional. e.g. "hello@trysaldo.com"
//   WAITLIST_WEBHOOK_URL    — optional. We POST {name,email,ts} here too so you
//                             can pipe to Airtable / Notion / Slack / a sheet.
//
// Install once: `npm install resend`
//
// Notes:
//   - Email body is intentionally lowercase, calm, plain. Matches brand_knowledge.md.
//   - We swallow errors to the user (returns 200) UNLESS the email itself fails to
//     queue — leaking signup state to brute-forcers helps no one.
//   - If you also want to store leads in a DB, drop the call here (line ~75).
// =============================================================================

import { Resend } from 'resend';

const FROM    = process.env.WELCOME_FROM_EMAIL || 'Saldo <hello@trysaldo.com>';
const REPLYTO = process.env.WELCOME_REPLY_TO   || 'hello@trysaldo.com';
const WEBHOOK = process.env.WAITLIST_WEBHOOK_URL;

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  // CORS for previews
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'method' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  const name  = String(body?.name  || '').trim().slice(0, 80);
  const email = String(body?.email || '').trim().toLowerCase().slice(0, 200);

  if (!name || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'name and a valid email are required' });
  }

  // 1) Send the welcome email
  try {
    await resend.emails.send({
      from:    FROM,
      to:      email,
      reply_to: REPLYTO,
      subject: 'welcome to the calm money app',
      html:    welcomeHtml(name),
      text:    welcomeText(name),
    });
  } catch (err) {
    console.error('[saldo] resend failed:', err);
    return res.status(500).json({ error: 'could not send welcome email' });
  }

  // 2) Optional: fan-out to a webhook (Airtable / Notion / Slack / sheet)
  if (WEBHOOK) {
    try {
      await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, ts: new Date().toISOString(), source: 'saldo-landing' }),
      });
    } catch (err) {
      // soft-fail — the user is in via email, the webhook is just a mirror
      console.warn('[saldo] webhook fan-out failed:', err);
    }
  }

  return res.status(200).json({ ok: true });
}

// -----------------------------------------------------------------------------
// Welcome email — HTML
// Voice-matched to brand_knowledge.md: lowercase, calm, plain, no exclamation
// marks, no emojis, no urgency.
// -----------------------------------------------------------------------------
function welcomeHtml(name) {
  const first = name.split(/\s+/)[0].toLowerCase();
  return `<!doctype html>
<html><head><meta charset="UTF-8">
<title>welcome to the calm money app</title>
</head>
<body style="margin:0;padding:0;background:#08080A;font-family:'Satoshi',-apple-system,system-ui,sans-serif;color:#F4F4F2;">
  <div style="background:#08080A;padding:48px 24px;">
    <div style="max-width:520px;margin:0 auto;background:#0E0E12;border:1px solid rgba(255,255,255,0.08);border-radius:24px;padding:40px 32px;">

      <div style="display:flex;align-items:center;gap:10px;margin-bottom:32px;">
        <span style="display:inline-block;width:28px;height:28px;border-radius:8px;border:2px solid #C8FF00;position:relative;">
          <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#C8FF00;font-weight:700;font-size:14px;">✓</span>
        </span>
        <strong style="font-family:'Clash Display',sans-serif;font-weight:700;font-size:20px;letter-spacing:-0.02em;color:#F4F4F2;">Saldo</strong>
      </div>

      <h1 style="font-family:'Clash Display','Satoshi',sans-serif;font-weight:600;font-size:28px;line-height:1.15;letter-spacing:-0.015em;margin:0 0 24px;color:#F4F4F2;">
        hey ${esc(first)} — you're in.
      </h1>

      <p style="color:#9A9AA2;font-size:16px;line-height:1.65;margin:0 0 18px;">
        thanks for signing up for saldo. you're on the early-access list. we'll send you the install link the week your wave opens — probably this summer.
      </p>

      <p style="color:#9A9AA2;font-size:16px;line-height:1.65;margin:0 0 18px;">
        a quick promise. we don't email a lot. when we do, it'll be short, and it'll matter. no countdowns. no "act now." no engagement tactics. that's not the brand.
      </p>

      <p style="color:#9A9AA2;font-size:16px;line-height:1.65;margin:0 0 18px;">
        we built saldo for people who are tired of being watched by their money app. <span style="color:#C8FF00;">look once a month. that's enough.</span>
      </p>

      <p style="color:#9A9AA2;font-size:16px;line-height:1.65;margin:0 0 32px;">
        if you ever want to leave, one click and you're gone. no hard feelings.
      </p>

      <p style="color:#62626B;font-size:14px;margin:0;">— the saldo team</p>

      <hr style="border:0;border-top:1px solid rgba(255,255,255,0.08);margin:32px 0 18px;">

      <p style="color:#62626B;font-size:12px;line-height:1.55;margin:0;">
        you received this because you signed up at trysaldo.com.<br>
        saldo is an informational budgeting tool, not a bank or financial advisor.
      </p>

    </div>
  </div>
</body></html>`;
}

// Plain-text fallback (calmer email clients, screen readers, deliverability)
function welcomeText(name) {
  const first = name.split(/\s+/)[0].toLowerCase();
  return `hey ${first} — you're in.

thanks for signing up for saldo. you're on the early-access list. we'll send you the install link the week your wave opens — probably this summer.

a quick promise. we don't email a lot. when we do, it'll be short, and it'll matter. no countdowns. no "act now." no engagement tactics. that's not the brand.

we built saldo for people who are tired of being watched by their money app. look once a month. that's enough.

if you ever want to leave, one click and you're gone. no hard feelings.

— the saldo team

---
you received this because you signed up at trysaldo.com.
saldo is an informational budgeting tool, not a bank or financial advisor.
`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
