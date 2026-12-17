# সাবেকি ডাকের সাজ — Digital Bengali Wedding Invitation

A cinematic, single-page Bengali wedding invitation (ডিজিটাল বিয়ের কার্ড) for
**অর্ণব সেনগুপ্ত ♥ ঋতুপর্ণা দত্ত — ৭ ফেব্রুয়ারি ২০২৭, কলকাতা**.
Theme: *Sabeki Daker Saaj* — shola-pith ivory, alta/vermilion, maroon and
jori-gold foil, translated into a clean modern UI that runs at 60fps on
mid-range phones.

---

## Quick start

```bash
npm install        # one-time
npm run dev        # local dev server (Vite)
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

Regenerate placeholder media / fonts if needed:

```bash
npm run fonts      # re-download subset woff2 fonts → public/fonts
PYTHONPATH=.pylibs python3 scripts/make-assets.py   # placeholder photos, OG image, audio
```

---

## Editing the invitation (the ONLY file you need)

Everything — names, parents, dates, venues, phone numbers, invitation text,
photo list, colours toggles, RSVP endpoint — lives in:

```
src/data/wedding.config.js
```

The build injects `<title>`, meta description, Open Graph tags and JSON-LD
event schema from the same file (see `vite.config.js`), so link previews stay
in sync automatically. Things you'll want to touch:

| What | Where in config |
|---|---|
| Couple names / parents / bios | `groom`, `bride` |
| Ceremonies (add/remove freely) | `events[]` |
| Countdown moment | `countdownTarget` (ISO with `+05:30`) |
| Bengali calendar line | `bengaliDate` (manual override, shown as-is) |
| Venue facts + **real coordinates** | `venue` — replace the `TODO` lat/lng (and `events[1].venue`) |
| Phone / WhatsApp numbers | `contacts`, `rsvp.whatsappNumber` |
| Site URL for sharing/OG | `meta.url` |
| Keep it out of Google | `meta.noindex: true` |
| Force light theme | `meta.theme: 'light'` (default `auto` follows the device) |
| Religious header | `religionHeader` |

Guest personalisation: append `?guest=মৌসুমী` to the URL — the hero shows
“প্রিয় মৌসুমী, আপনাকে সাদর আমন্ত্রণ।”

## Replacing photos, music, OG image

- **Photos**: drop files into `public/media/photos/` (keep the names
  `pre-wedding-01.jpg…08.jpg`, `groom.jpg`, `bride.jpg`, or edit
  `gallery[]`/portrait paths in the config). Export ~1200px JPEG/WebP, ≤ 200KB.
- **Music**: replace `public/media/audio/shehnai-placeholder.wav` (a soft
  generated tanpura-style drone) with your track, e.g.
  `shehnai-instrumental.mp3`, and update `music.src`. Muted by default;
  starts only after the guest taps the gate.
- **OG / share image**: `public/media/og/og-image.jpg` (1200×630) — regenerate
  with real names/dates via `scripts/make-assets.py`, or drop in your own.
- **Downloadable card fallback**: `public/media/og/card-fallback.jpg` is used
  if in-browser card capture fails.

## RSVP backend

The form posts JSON `{ name, guests, attending, message, lang, ts }` to
`rsvp.endpoint`. Two free options:

1. **Formspree** — create a form at formspree.io, paste
   `https://formspree.io/f/xxxxxxx` into `rsvp.endpoint`.
2. **Google Sheets via Apps Script** — deploy a doPost(e) web app that appends
   `JSON.parse(e.postData.contents)` to a sheet, paste its URL.

Leave `endpoint` empty and the submit button sends the RSVP over WhatsApp
(fallback button is always shown regardless).

## Deploy

**Live: https://trishaadio.github.io/KimiWedding/**

GitHub Pages serves the built site from the `gh-pages` branch; `main` holds
the source. The build uses `base: '/KimiWedding/'` (project-Pages subpath) —
for a custom/root domain, build with `VITE_BASE='/' npm run build`.

To publish changes:

```bash
npm run build
git add -A && git commit -m "..." && git push origin main   # source
# deploy the fresh build:
git worktree add .ghp --detach && cd .ghp \
  && git checkout --orphan ghp-clean && git rm -rf . \
  && cp -r ../dist/. . && touch .nojekyll && git add -A \
  && git commit -m "Deploy" && git push -f origin ghp-clean:gh-pages
cd .. && git worktree remove .ghp --force && git branch -D ghp-clean
```

Pages rebuilds within ~1 minute. Other static hosts (Netlify / Vercel /
Cloudflare Pages) work too: build command `npm run build`, output `dist`,
with `VITE_BASE='/'`.

A minimal service worker (`public/sw.js`, network-first for documents)
speeds up repeat visits; a `manifest.webmanifest` makes it installable.

---

## Architecture

**Stack: Vite + vanilla ES modules + hand-written CSS** (no framework).
A single scrolling invitation doesn't need a client-side framework runtime —
this keeps initial JS at **~21 KB gzipped** and gives full control over the
single rAF loop. GSAP + ScrollTrigger + Lenis are used for motion, but they
are **dynamically imported only on capable devices** (see tiers), so LOW-tier
phones never download them (~52 KB gz saved). html-to-image, the lightbox and
the confetti burst are also dynamic imports.

```
src/
  data/wedding.config.js   ← single source of truth
  styles/                  fonts (generated), tokens, base, ornaments, sections
  js/
    core/    store (pub/sub) · tier (quality system) · motion (GSAP/Lenis)
             i18n (বাংলা|EN) · audio · ambient (petal canvas) · cursor
    sections/ intro, hero, card, countdown, couple, events, venue,
              gallery (+lightbox), rsvp (+confetti), footer (chrome)
    utils/   dom, bn numerals, icons, ics/calendar, share, reveal
public/
  fonts/     self-hosted woff2 subsets (unicode-range; only 2 preloaded)
  media/     photos, audio, og images
```

### Quality tiers (`data-tier` on `<html>`)

1. **detect()** scores `deviceMemory`, `hardwareConcurrency`,
   `connection.effectiveType`/`saveData`, screen size and
   `prefers-reduced-motion` (reduce ⇒ LOW).
2. **probe()** samples rAF FPS for ~1s behind the intro gate and may
   downgrade once before motion libraries load.
3. **monitor()** keeps a rolling FPS average; < 45fps for 2s auto-downgrades
   one tier (never upgrades back → no flicker).

| | HIGH | MEDIUM | LOW |
|---|---|---|---|
| Smooth scroll | Lenis | native | native |
| Reveals | GSAP+ScrollTrigger | GSAP | CSS + IntersectionObserver |
| Parallax / scrub pins | full | ≤ 2 sections | none |
| Petals | ≤ 80 canvas (DPR ≤ 2) | ≤ 15 (DPR ≤ 1.5) | none |
| Glass/backdrop-filter | yes | no | no |
| Map | IO preload (300px) | IO preload | tap only |

Ambient effects register with `minTier`; a downgrade disables them in order
(particles → parallax → scrub pins). Sections animate **transform/opacity
only**; reveals fire `once`; the countdown recomputes from the target
timestamp every tick (drift-free, resyncs after tab-hide).

### Performance checklist (measured in Chromium, 390×844 & 1440×900)

- Initial JS **20.9 KB gz**; CSS **8.8 KB gz**; GSAP+Lenis split out ✓
- Fonts: 2 preloaded subsets, rest on-demand via unicode-range ✓
- CLS **0.001** (images have explicit dimensions) ✓
- Zero console errors (the only exception in this sandbox: google.com is
  unreachable, so the map iframe 404s — the lazy facade logic is unaffected)
- `content-visibility: auto` + `contain` on below-fold sections ✓
- Images lazy-loaded with `decoding="async"` ✓
- Countdown on the shared ticker; aria-live throttled to minute changes ✓

### Tested

Chrome (desktop/Android emulation), 390×844 + 1440×900, Bengali & English
modes, dark *royal night* theme, `prefers-reduced-motion` (forces LOW: no
GSAP/Lenis downloaded, CSS reveals only), guest param, card flip, lightbox
keyboard nav, RSVP validation + WhatsApp fallback, venue tabs.

### TODO before sending the link

- [ ] `meta.url` → real deployed URL
- [ ] `venue.lat/lng` (+ `events[1].venue`) → real hall coordinates
- [ ] Real photos in `public/media/photos/`
- [ ] Real music track (+ `music.src`)
- [ ] Real phone numbers in `contacts` / `rsvp.whatsappNumber`
- [ ] `rsvp.endpoint` if you want sheet/Formspree collection
