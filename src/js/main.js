/**
 * main.js — boot orchestration.
 *
 * Sequence:
 *  1. i18n + tier detection (synchronous, before paint settles).
 *  2. Intro gate renders instantly; the 1s FPS probe runs behind it.
 *  3. Motion runtime (GSAP/Lenis) loads only for HIGH/MEDIUM tiers —
 *     LOW devices never download those chunks.
 *  4. Sections render from the config, then wire tier-appropriate motion.
 *  5. Live FPS monitor can auto-downgrade (never upgrade) mid-session.
 */
import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/ornaments.css';
import '../styles/sections.css';
import config from '../data/wedding.config.js';
import { store } from './core/store.js';
import { tier, registerAmbient } from './core/tier.js';
import { createMotion } from './core/motion.js';
import { i18n } from './core/i18n.js';
import { audioCtl } from './core/audio.js';
import { initCursor } from './core/cursor.js';
import { asset } from './utils/dom.js';

import initIntro from './sections/intro.js';
import initHero from './sections/hero.js';
import initCard from './sections/card.js';
import initCountdown from './sections/countdown.js';
import initCouple from './sections/couple.js';
import initEvents from './sections/events.js';
import initVenue from './sections/venue.js';
import initGallery from './sections/gallery.js';
import initRsvp from './sections/rsvp.js';
import initChrome from './sections/footer.js';

async function boot() {
  /* 1 ─ synchronous foundations */
  i18n.init();
  const tierValue = tier.detect();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  audioCtl.init(asset(config.music.src), config.music.volume);

  /* 2 ─ gate first: guests see craft immediately, probe runs behind it */
  const ctxBase = { config, store, tier, i18n, reducedMotion, registerAmbient, motion: null, ease: 'power3.out' };
  initIntro(ctxBase);
  const fps = await tier.probe();

  /* 3 ─ motion runtime for capable tiers (after possible downgrade) */
  const motion = reducedMotion ? null : await createMotion(tier.value);

  /* 4 ─ full context + sections */
  const ctx = { ...ctxBase, motion };
  initHero(ctx);
  initCard(ctx);
  initCountdown(ctx);
  initCouple(ctx);
  initEvents(ctx);
  initVenue(ctx);
  initGallery(ctx);
  initRsvp(ctx);
  initChrome(ctx);
  initCursor(ctx);

  /* 5 ─ live monitor + housekeeping */
  if (!reducedMotion) tier.monitor();

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () =>
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
    );
  }

  // eslint-disable-next-line no-console
  console.info(`[boot] tier=${tier.value} (detected ${tierValue}), probe=${Math.round(fps)}fps, motion=${motion ? 'gsap' : 'css'}`);
}

boot();
