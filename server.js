// =============================================================================
// Saldo — Railway server
// =============================================================================
// Express server: serves the static landing page + handles /api/early-access
// (the same Resend welcome-email flow that was previously a Vercel serverless
// function). Railway runs this as a long-lived process and binds to $PORT.
//
// REQUIRED env vars in Railway (Settings → Variables):
//   RESEND_API_KEY          re_... from resend.com → API Keys
//   WELCOME_FROM_EMAIL      e.g. "Saldo <hello@trysaldo.com>" — domain must be verified in Resend
//   WELCOME_REPLY_TO        optional, e.g. "hello@trysaldo.com"
//   WAITLIST_WEBHOOK_URL    optional, fan-out POST {name,email,ts} (Airtable/Notion/Slack/sheet)
//
// Railway sets PORT automatically. Local dev defaults to 3000.
// =============================================================================

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const FROM    = process.env.WELCOME_FROM_EMAIL || 'Saldo <onboarding@resend.dev>';
const REPLYTO = process.env.WELCOME_REPLY_TO   || undefined;
const WEBHOOK = process.env.WAITLIST_WEBHOOK_URL;
const RESEND_KEY = process.env.RESEND_API_KEY;

const resend = RESEND_KEY ? new Resend(RESEND_KEY) : null;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ----- middleware
app.use(express.json({ limit: '20kb' }));
app.disable('x-powered-by');
app.set('trust proxy', 1);

// ----- static files: index.html, Product/*, etc.
app.use(express.static(__dirname, {
  extensions: ['html'],
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(jpe?g|png|webp|svg|mp4|woff2?)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  },
}));

// ----- health check (Railway uses this)
app.get('/healthz', (req, res) => {
  res.json({ ok: true, resend: !!RESEND_KEY, ts: new Date().toISOString() });
});

// ----- POST /api/early-access — Resend welcome flow
app.post('/api/early-access', async (req, res) => {
  const name  = String(req.body?.name  || '').trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 200);

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'valid email required' });
  }
  if (!resend) {
    console.warn('[saldo] RESEND_API_KEY missing — accepting signup but no email sent', { email });
    fanOut({ name, email });
    return res.json({ ok: true, dev: 'no_resend_key' });
  }

  try {
    await resend.emails.send({
      from:     FROM,
      to:       email,
      reply_to: REPLYTO,
      subject:  'welcome to the calm money app',
      html:     welcomeHtml(name),
      text:     welcomeText(name),
    });
  } catch (err) {
    console.error('[saldo] resend failed:', err);
    return res.status(500).json({ error: 'could not send welcome email' });
  }

  fanOut({ name, email });
  res.json({ ok: true });
});

function fanOut({ name, email }) {
  if (!WEBHOOK) return;
  fetch(WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, ts: new Date().toISOString(), source: 'saldo-landing' }),
  }).catch(err => console.warn('[saldo] webhook fan-out failed:', err));
}

// ----- catch-all: serve index.html for unknown routes (so deep-links work)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ----- welcome email templates (voice-matched to brand_knowledge.md)
function welcomeHtml(name) {
  const first = (name || '').split(/\s+/)[0].toLowerCase() || 'friend';
  return `<!doctype html><html><head><meta charset="UTF-8"><title>welcome to the calm money app</title></head>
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

function welcomeText(name) {
  const first = (name || '').split(/\s+/)[0].toLowerCase() || 'friend';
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

// ----- start
app.listen(PORT, () => {
  console.log(`[saldo] listening on :${PORT}  ·  resend=${RESEND_KEY ? 'on' : 'OFF (dev mode)'}  ·  from=${FROM}`);
});
