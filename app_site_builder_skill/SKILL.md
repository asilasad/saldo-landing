---
name: app-site-builder
description: "Build a high-converting landing page for an AI consumer app, using a fixed 14-section stack, brand-knowledge-driven copy, Higgsfield Marketing Studio for media, and an automatic QA-loop that grades the result on 12 dimensions (1–10 each) and iterates until every score ≥ 8 — including positioning fidelity to the brand. Use whenever the user wants to build, rebuild, redesign, or revise an AI-product landing site, marketing site, waitlist page, or product launch page; or asks to 'build a converting site', 'design our landing page', 'make a single-page site that converts', 'generate the site with images and videos', 'audit the landing page', or 'iterate on the homepage'. Requires a brand_knowledge.md (positioning, voice, palette, typography) and a Product folder of generated images/videos in the working directory."
---

# app-site-builder

A repeatable, opinionated builder for single-page AI-consumer marketing sites. Encodes what separates the best consumer-fintech / AI-app landing pages (Mercury, Copilot, Linear, Granola, Attio, Wispr, YNAB) from the median, plus a strict 12-dimension QA loop that *blocks ship* until every score is 8 or higher.

## When this skill triggers

- "Build / rebuild / redesign the site / landing page / homepage"
- "Make a converting waitlist page"
- "Design the launch page for [app]"
- "Generate the site with the brand visuals"
- "Audit / iterate on the homepage" (skip to Step 5)
- Any request to wire a `Get early access` flow with email capture

## Hard prerequisites (refuse to start until both exist)

1. **`brand_knowledge.md`** in the working folder, containing at minimum: positioning, target audience (who-for / who-not-for), voice rules (use/avoid word list), color palette tokens, typography, the unsolved-problem wedge, and the unbreakable brand rules.
2. **`Product/` folder** in the working folder containing image and video assets named with a leading two-digit index (e.g. `01_hero_phone_pdf.jpeg`). The site references files by name from this folder. If empty or missing, instruct the user to generate visuals first (via Higgsfield `marketing_studio_image` / `marketing_studio_video`) and pause.

If either is missing, do not generate the site. State what's missing and stop.

## The 8 non-negotiables

If a draft violates one, fix it before grading.

1. **Hero clarity ≤ 4 seconds.** A stranger seeing only the hero must be able to say what the product does and who it's for. H1 ≤ 6 words. Sub ≤ 14 words.
2. **Positioning wedge above the fold.** The thing that makes you not-a-competitor must be visible before any scroll. For Saldo that's "no bank login."
3. **One primary CTA verb, reused.** Never more than 2 distinct intents on the page. Saldo's primary is `Get early access →`.
4. **Looped product video or animated UI in the hero — never a stock lifestyle photo.** Mercury-grade if possible.
5. **Trust signal within 1 viewport of every CTA.** Privacy / "no login" / "your data never leaves your device" type proof.
6. **Real-feeling social proof, not curated 5-star cards.** Tweet/DM screenshots, founder quotes, named outcomes.
7. **Mobile hierarchy preserved.** The hero collapses cleanly to a tappable 1-screen pitch with the same H1 + CTA visible.
8. **On-brand voice.** Read every header aloud. If any line sounds like Cleo, YNAB, Rocket Money, or "boss-babe" hustle copy — kill it. The brand is calm; the words must be calm.

## Workflow

### Step 1 · Load the brand

Read `brand_knowledge.md` end-to-end. Extract into memory:
- One-line positioning
- Top tagline
- Primary CTA verb (and the secondary, if any)
- Color tokens (background, accent, text scale)
- Type stack + scale
- Use-words / avoid-words
- The unbreakable rules (typically a numbered list near the end)
- The section stack the brand_knowledge prescribes (overrides the default stack below if present)

### Step 2 · Inventory the Product folder

List every file in `Product/`. Categorize by intent (hero video, hero still, lifestyle, UI mockup, packaging, IG asset, TT asset, ad asset). If a planned section's matching asset is missing, flag the gap for Step 4. Never reference a file path that doesn't exist on disk.

### Step 3 · Pick the section stack

**Default 14-section stack** (use unless brand_knowledge specifies its own):

| # | Section | Required media | Copy mode |
|---|---|---|---|
| 1 | Nav (fixed, transparent → solid on scroll) | Logo SVG | Minimal links + primary CTA |
| 2 | Hero | Looped product video (preferred) OR animated UI / hero still | H1 ≤6 words, sub ≤14 words, 2 CTAs |
| 3 | Trust strip / privacy promise | None | Single sentence |
| 4 | The problem we solve (split layout) | Optional lifestyle still | Plain-spoken 2-column |
| 5 | 3-step demo (Drop / Sort / See) | 3 UI mockups OR animated cards | Three sentences max |
| 6 | Feature grid (5–6 cards) | Mini UI fragments per card | One header + one sentence |
| 7 | Interactive / "try it now" block | Embedded mock OR static demo with mock data | One inviting sentence |
| 8 | Outcome stats (3 big monospace numbers) | None | Number + 1-line caption |
| 9 | Tweet / DM / quote wall | 6–9 quote screenshots OR styled quote cards | None (let the proof breathe) |
| 10 | Compare table | None | Lime check vs grey dash |
| 11 | Privacy deep section | Privacy diagram still | Diagram label + one paragraph |
| 12 | The ritual / lifestyle section | Lifestyle still (packaging / kit) | Brand-emotional copy |
| 13 | FAQ | None | 5–7 honest answers |
| 14 | Final CTA + footer | Hero video looping faintly behind | Re-state the wedge + primary CTA |

### Step 4 · Generate any missing assets

If Step 2 flagged gaps, generate the missing images/videos via Higgsfield Marketing Studio:
- Images: `marketing_studio_image`, aspect ratio matched to use
- Videos: `marketing_studio_video`, hero is typically 16:9, social hooks 9:16
Every prompt must reinforce the brand tokens (palette hex codes, "lime never > 5% of canvas," "no people unless brand approves," etc.). Save returned files to `Product/` with a sequential index in the filename. Pause and re-inventory before continuing.

### Step 5 · Build / edit `index.html`

Single self-contained HTML file:
- `<style>` block uses the brand color tokens as CSS variables — no exceptions
- Fonts from `api.fontshare.com` (or matching CDN) — Clash Display + Satoshi by default
- Sections in the stack order from Step 3
- `Get early access →` button opens a modal (or smooth-scrolls to inline form) with **email + name** only
- Form `POST`s to a Vercel/Netlify serverless function endpoint (`/api/early-access`) which calls **Resend** to send the welcome email. The HTML includes a placeholder endpoint and a comment explaining the env vars needed (`RESEND_API_KEY`, `WELCOME_FROM_EMAIL`)
- Minimal JS: nav scroll state, intersection-observer reveals, count-up for big numbers, modal open/close, fetch-and-toast on form submit
- Mobile: every section reflows to single column at `max-width: 860px`; hero CTA stays sticky if possible
- A11y: every form field labeled, semantic landmark tags, `aria-live="polite"` on form-success toast

### Step 6 · QA loop (this is the hard part)

After the first build, **grade the page on all 12 dimensions** below (1–10 each). If any dimension scores < 8, **iterate**. Iteration means: explicitly state which dimension(s) failed, what change you'll make, then make the change. Re-grade after each iteration. Continue until every dimension ≥ 8. Do not announce ship until that floor is met.

#### The 12 QA dimensions

1. **Hero clarity (4-second test)** — can a stranger describe what the product does after 4 seconds on the page?
2. **Positioning visibility above the fold** — is the brand's wedge (the "we are NOT like the others" thing) readable without scrolling?
3. **Demo quality** — looped product video (10) > animated UI (8) > static product screenshot (6) > stock photo (3)
4. **Trust density** — count viewports between every CTA and the nearest trust signal. Avg ≤ 1 viewport = 9+. Avg ≥ 2 = ≤ 6.
5. **Social proof realness** — real-looking tweet/DM/quote screenshots (10), styled quote cards with named persons (8), generic star ratings (5)
6. **CTA discipline** — single primary verb, ≤ 2 distinct intents page-wide. Score down per extra verb.
7. **Visual identity strength** — would a stranger recognize this is the brand if the logo were removed? Lime hits, type choices, dark mode discipline, motion language all count.
8. **Mobile hierarchy** — at 375px wide, does the hero still pass the 4-second test? Are touch targets ≥ 44px? Is the primary CTA still in the first viewport?
9. **Quantified outcomes** — at least 3 specific numbers on the page (waitlist count, time-to-value, accuracy %, etc.).
10. **Friction-to-try** — can a stranger experience a product moment without signing up? (Interactive demo, sample PDF, sandbox.) If only signup gates value, score ≤ 6.
11. **On-brand voice** — read every header aloud. Score down 1 per phrase that violates the brand's "avoid words" list. Score down 2 per line that sounds like a competitor.
12. **Conversion mechanics** — is `Get early access` reachable from every viewport without scrolling back up? (Fixed nav CTA counts.) Is the form ≤ 2 fields? Does success state confirm the welcome email is sent?

#### Iteration playbook by failure mode

- **Hero clarity < 8** → shorten H1, replace adjectives with nouns, remove every word that's not load-bearing
- **Demo quality < 8** → replace static with animated/video; if no video exists, generate one in Step 4 and re-enter
- **Trust density < 8** → add a one-liner privacy ribbon near each CTA
- **Social proof realness < 8** → swap generic testimonials for tweet/DM-style screenshots with realistic timestamps and handles
- **On-brand voice < 8** → rewrite using the brand's `use words` list; remove anything from `avoid words`
- **Mobile hierarchy < 8** → revisit hero — shrink type, stack columns, hide non-essential nav links
- **Conversion < 8** → add `Get early access` to fixed nav, reduce form fields, add inline reassurance ("no credit card", "we never share your email")
- **Visual identity < 8** → audit lime coverage (≤5% per section), add one signature motion, kill anything that looks generic-dark-saas

After every iteration cycle, output a one-line grade table:

```
Iteration N: [hero 9] [positioning 9] [demo 8] [trust 9] [proof 8] [cta 9] [identity 9] [mobile 8] [outcomes 8] [friction 8] [voice 9] [conversion 8] → SHIP
```

Only declare SHIP when every score is ≥ 8.

### Step 7 · Wire the welcome email

Create `api/early-access.js` (Vercel / Netlify serverless function) that:
- Validates `name` and `email` from the request body
- Calls Resend SDK (`resend.emails.send`) with:
  - `from`: `Saldo <hello@trysaldo.com>` (placeholder — user replaces)
  - `to`: the submitted email
  - `subject`: matches the welcome-email subject in `brand_knowledge.md` (default: `welcome to the calm money app`)
  - `html`: a styled email using brand palette + a single lime accent, voice-matched to brand
- Returns `{ ok: true }` on success
- Includes env vars in a comment header: `RESEND_API_KEY`, `WELCOME_FROM_EMAIL`, `WELCOME_REPLY_TO`

The HTML form `POST`s to `/api/early-access` with `fetch()` and shows a calm success toast: *"check your inbox — we've sent you a note."*

### Step 8 · Deliver

When every QA dimension ≥ 8 and the email function is wired:
- Save `index.html` and `api/early-access.js` to the working folder
- Present the files to the user (`mcp__cowork__present_files`)
- Include a one-paragraph handoff: where to set Resend env vars, what domain to wire DNS for, and the brand-knowledge rules they should never violate when editing later

## References

### Default color tokens (override from brand_knowledge.md if specified)

```
--bg:         #08080A
--bg-2:       #0E0E12
--surface:    #121217
--surface-2:  #17171D
--line:       rgba(255,255,255,0.08)
--line-2:     rgba(255,255,255,0.14)
--txt:        #F4F4F2
--txt-dim:    #9A9AA2
--txt-faint:  #62626B
--lime:       #C8FF00
--lime-dim:   #9FCC00
--lime-glow:  rgba(200,255,0,0.18)
--breath:     #E8F4D9
```

### Default type stack

- Display: Clash Display 600/700
- Body: Satoshi 400/500/700
- Mono: JetBrains Mono (raw data only)

### Anti-patterns this skill refuses to produce

- Stock lifestyle photography ("happy person with phone")
- Bank logo walls / "connects to 13,000+ institutions"
- Award-badge clutter under the hero
- Confetti, dollar signs, "level up your money" copy
- Multiple distinct CTA verbs (≥ 3) on the page
- AI orbs with no purpose beyond decoration (orb must mean something in-product)
- Auto-playing music or pop-up newsletter modals
- Cookie banners written in legalese (use plain language)

### Resend welcome email template (copy-paste starting point)

```html
<!DOCTYPE html>
<html>
<head><style>
body { background:#08080A; color:#F4F4F2; font-family: 'Satoshi', system-ui, sans-serif; margin:0; padding:48px 24px; }
.wrap { max-width: 520px; margin: 0 auto; }
h1 { font-family:'Clash Display', sans-serif; font-weight:600; font-size:28px; letter-spacing:-0.015em; margin:0 0 24px; }
p { color:#9A9AA2; font-size:16px; line-height:1.6; margin:0 0 16px; }
.lime { color:#C8FF00; }
.sig { color:#62626B; font-size:14px; margin-top:32px; }
</style></head>
<body><div class="wrap">
  <h1>hey, you're in.</h1>
  <p>thanks for signing up for saldo. you're on the early-access list — we'll send you the install link the week we open you up.</p>
  <p>quick promise: we don't email a lot. when we do, it'll be short, and it'll matter. no countdowns. no urgency. no "act now."</p>
  <p>if you ever want to leave, one click and you're gone. no hard feelings.</p>
  <p class="sig">— the saldo team</p>
</div></body>
</html>
```

### Brand-knowledge field map

The skill expects these fields by name in `brand_knowledge.md`:
- `positioning_statement`
- `tagline_primary`
- `audience_for` / `audience_not_for`
- `voice_use` / `voice_avoid`
- `color_tokens`
- `type_stack`
- `unbreakable_rules`
- `section_stack` (optional override)

If a field is missing, fall back to the defaults in this file and surface the gap in the handoff.
