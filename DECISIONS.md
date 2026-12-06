# DECISIONS.md — brettcoryell-site

Architectural and design decisions for agents (Coda, Cadence, Lumen) working on this repo.
Read this before making any non-trivial change. These are rules, not suggestions.

---

## Stack & Deployment

- **Static only.** Plain HTML/CSS/JS — no framework, no build step, no Tailwind. Do not introduce any of these unless Brett explicitly asks.
- **One approved exception (2026-12-05): the writing generator.** `tools/idm-build/` is a local Node script that turns *In Defense of Management* essays into static pages (`map.html`, `writing/`, `css/writing-tokens.css`). Brett runs it on his Mac; its output is committed. Vercel still runs no build, and no React or framework code ships to visitors. See `tools/idm-build/README.md`.
- **Auto-deploys from `master`** via Vercel. One commit to master = one production deploy.
- **DNS lives at Hover.** A records point to `76.76.21.21`. Do not touch DNS unless Brett is present.
- **Local preview:** `node tools/idm-build/serve.mjs` (port 4242), which mimics Vercel's `cleanUrls` so `/map` and `/writing/<slug>` resolve. `python3 -m http.server 4242` still works for the home page.

### Vercel subdomain CLI

The correct command for attaching a custom subdomain is:
```
vercel alias set <subdomain.brettcoryell.com> <vercel-deploy-url>
```
Do **not** use `vercel domains add` — that attempts to take over nameservers for the root domain.

---

## Live Subdomains

These are live and should not be repointed without Brett's explicit instruction:

| Subdomain | App |
|---|---|
| `resume.brettcoryell.com` | ai-resume |
| `msm.brettcoryell.com` | market-signal-monitor |
| `tokenburn.brettcoryell.com` | token-burn |
| `polaris.brettcoryell.com` | polaris |
| `magellan.brettcoryell.com` | magellan (formerly career-explorer) — Vercel deployment protection (SSO) is intentionally left ON, per Brett's 2026-07-14 decision; the homepage card links here but visitors hit a Vercel login wall until Brett turns it off |

DNS: resolves via a wildcard/shared A record at Hover (`76.76.21.21`) rather than a dedicated CNAME per subdomain — confirmed 2026-07-14 when `magellan.brettcoryell.com` resolved and issued a cert immediately via `vercel alias set`, with no new Hover record added.

---

## Theme Architecture

### Three-layer token chain

1. **Primitive layer** — raw palette values declared as `--primitive-*` in `:root` (index.html). Never referenced directly by components.
2. **Semantic site layer** — role-named tokens (`--color-bg-page`, `--color-text-primary`, etc.) defined in `themes/default.css`. This is what components consume.
3. Components use `--color-*` semantic tokens and never raw hex or `--primitive-*` values directly.

### Cross-repo token rule

`themes/default.css` is **identical across all five repos**: brettcoryell-site, ai-resume, polaris, token-burn, market-signal-monitor.

> **If you add a new token name to `themes/default.css`, you must add it to all five repos in the same commit or session.** Do not add tokens to one repo only.

The comment inside `themes/default.css` restates this rule. DECISIONS.md is the enforcement point.

### Link text colour (2026-12-05, Brett)

Blue that is read as words (text links such as "Open →" and "Read →", and small card labels) uses `--color-text-link`: sky-ink `#3f6485`, 6.2:1 on white. Sky `#7a9cb8` (`--color-interactive`) is 2.9:1 on white, too light for text. It stays the colour for buttons, focus outlines and hover accents. This departs from Site Design Guide v1.1 §4.1 and §6.5 ("Read →" in sky) until the guide is updated. The token is in `default.css` in all five repos.

### No tan (2026-12-05, Brett)

Brett does not want tan. `--color-accent-warm` (`#c4956a`) was removed from `default.css` in all five repos, and the unused `--primitive-warm` and `--primitive-coral` from this site's `index.html`. Coral `--color-accent-path` (`#D85A30`) stays in the shared theme: Polaris uses it for Must-fix pills and its path accent, and Token Burn uses coral as `--tb-accent`. Site Design Guide v1.1 §4.1 still lists `warm` until it is updated.

### Design Guide

The canonical **Site Design Guide v1.1** lives in Google Drive at ID `1XvkBGW3RL7zGOcmezC_QZsa_GAS6-MUrFEFpLTCrod8`. It is the authority on color palette, type scale, spacing, and component patterns. Read it before making visual changes.

---

## Design Hard Rules

These apply to every change, no exceptions without Brett's explicit approval:

- **No text-shadow** on any text, except the hero tagline text and its temporary JS animation clone. Those two hero-only exceptions preserve readability over the cloud background; do not add text shadows elsewhere.
- **No hero gradient scrim** over the background image.
- **No dark mode toggle.** The site is light-mode only.
- **Section headers are serif** (Georgia, 1.6rem, weight 400). Do not switch to sans-serif.
- **CTA button is solid fill** — sky-deep (`#5b7d99`) background, white text, `brightness(0.88)` on hover. Not outlined.
- **No all-caps on label text.**
- **Project cards open in-place** — no `target="_blank"`.

---

## Hero Animation

The v16 animation sequence is **locked**. Do not change the order or timing:

1. Drift in
2. Brightness lift
3. Float
4. Nudge
5. Sonar

`prefers-reduced-motion` must be respected — the animation must not run when the user has reduced motion enabled.

The **photo credit** fades out when tagline line 4 floats up, and fades back in on scroll. This behavior is intentional; do not remove it.

---

## Site Structure

### Navigation
- Fixed nav, transparent over hero → white/blur on scroll.
- Top nav links: Writing, Projects, About.
- Footer nav: Projects, About, LinkedIn, Email (pipe-separated).
- Dynamic copyright year via JS.

### Hero
- Full-viewport background image (`xingchen-yan-lYBDJP9oSEk-unsplash.jpg`, Unsplash, attribution in photo credit element).
- Four-line serif italic tagline.
- See Hero Animation section above for animation rules.

### Ariel band
- Background: sky-pale (`#dce8f0`). Left border: sky-deep (`#5b7d99`). Text: ink-colored italic.
- Button links to `https://resume.brettcoryell.com`.

### Writing section (In Defense of Management)
- Honey and the honeycomb appear **only** on writing pages (`/map`, `/writing/…`) and in the favicon mark. The rest of the site keeps the Site Design Guide. Writing-layer rules live in `DESIGN.md`.
- Writing pages load `css/writing-tokens.css` (generated from the design system's `tokens.json`) and `css/writing.css`. The bundle's unprefixed tokens (`--surface`, `--lit`, …) are defined only inside `.idm-art`, so they cannot leak.
- Maps, the mark and dimension drawings come from the design system's `bundle.js`, rendered to SVG unchanged. Do not redraw them.
- Menu (Brett, 2026-12-05): Writing, The map, Projects, About. "Writing" appears only once at least one essay is published. Hero line 4 links to `/map`; the float animation still targets the Ariel button (retargeting it needs Brett's sign-off).
- Newsletter platform (Brett, 2026-12-05): **Kit**, sending from Brett's own domain. `email/` holds the email images (generated by `tools/idm-build/newsletter.mjs`); issue HTML lives in the in-defense-of-management repo's `newsletter/`. No signup form on the site yet (deferred).

**The old home-page writing block is intentionally removed from the live page** pending real content.
- Markup is preserved verbatim in `_writing-section.html` at the repo root.
- To restore: paste the block back between the Ariel band and the Projects section; add "Writing" back to both the top nav and footer nav. All CSS classes (`.writing-grid`, `.writing-card`, etc.) are already in `index.html` — no CSS work required.

### Projects section
- Label: **"Things I've Built"** — Brett's voice. Do not normalize to "Projects" or similar.
- Current cards (in order): Market Signal Monitor, Token Burn, Talk to Ariel, Polaris.
- Cards link to their respective subdomains (see Live Subdomains above).

### About section
- Short paragraph, 68ch max-width.

---

## Deferred (not forgotten)

- **Site background color:** slightly creamier than pure white — Brett's idea, no timeline set.
