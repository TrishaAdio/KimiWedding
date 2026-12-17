/**
 * tier.js — device-adaptive quality system.
 *
 * 1. detect()  — scores hardware/network signals → initial tier.
 * 2. probe()   — ~1s rAF FPS sample on the intro gate; may downgrade once.
 * 3. monitor() — after boot, rolling FPS average; if < 45 for 2s,
 *    auto-downgrade one tier (never upgrades back → no flicker).
 *
 * The tier is exposed as <html data-tier="high|medium|low"> and via the
 * store ('tier'). Sections register ambient effects with
 * ctx.registerAmbient({ minTier, disable }) so a downgrade can strip
 * particles → parallax → fancy reveals in that order.
 */
import { store } from './store.js';

const RANK = { low: 0, medium: 1, high: 2 };
const lower = (t) => (t === 'high' ? 'medium' : t === 'medium' ? 'low' : 'low');

export const tier = {
  get value() {
    return store.get('tier') ?? 'medium';
  },

  detect() {
    const nav = navigator;
    const conn = nav.connection ?? {};
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let score = 0;
    const mem = nav.deviceMemory ?? 4;
    const cores = nav.hardwareConcurrency ?? 4;
    const et = conn.effectiveType ?? '4g';

    score += mem >= 8 ? 2 : mem >= 4 ? 1 : mem >= 2 ? -1 : -3;
    score += cores >= 8 ? 2 : cores >= 4 ? 1 : -2;
    score += et === '4g' ? 1 : et === '3g' ? -1 : -3;
    if (conn.saveData) score -= 4;
    if (screen.width >= 1024) score += 1; // desktops usually have headroom

    let value = score >= 3 ? 'high' : score >= 0 ? 'medium' : 'low';
    if (reduced) value = 'low'; // motion-wise; layout/content unchanged

    store.set('tier', value);
    document.documentElement.dataset.tier = value;
    return value;
  },

  /**
   * FPS probe while the guest looks at the gate (~1s).
   * Returns the measured fps; downgrades once if the device
   * can't hold the tier detect() guessed.
   */
  probe(durationMs = 1000) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      let frames = 0;
      const tick = (now) => {
        frames++;
        if (now - t0 < durationMs) requestAnimationFrame(tick);
        else finish(now);
      };
      const finish = (t1) => {
        const fps = (frames / (t1 - t0)) * 1000;
        const t = tier.value;
        if ((t === 'high' && fps < 48) || (t === 'medium' && fps < 34)) {
          tier.set(lower(t), 'probe');
        }
        resolve(fps);
      };
      requestAnimationFrame(tick);
    });
  },

  /** Live monitor: sustained < 45fps for ~2s → downgrade one tier. */
  monitor() {
    let belowSince = null;
    let ema = 60; // exponential moving average of frame fps
    const loop = (now, last) => {
      requestAnimationFrame((n) => loop(n, now));
      const dt = now - last;
      if (dt <= 0 || dt > 250) return; // tab was hidden — ignore
      ema = ema * 0.92 + (1000 / dt) * 0.08;
      if (ema < 45 && tier.value !== 'low') {
        belowSince ??= now;
        if (now - belowSince > 2000) {
          tier.set(lower(tier.value), 'monitor');
          belowSince = null;
        }
      } else {
        belowSince = null;
      }
    };
    requestAnimationFrame((n) => loop(n, n));
  },

  set(value, reason = '') {
    if (RANK[value] >= RANK[tier.value ?? 'high']) return; // never upgrade
    store.set('tier', value);
    document.documentElement.dataset.tier = value;
    disableAmbientAbove(value);
    // eslint-disable-next-line no-console
    console.info(`[tier] → ${value}${reason ? ` (${reason})` : ''}`);
  },
};

/* ── ambient registry ─────────────────────────────────────────── */
const ambient = []; // { minTier, disable }

export function registerAmbient(entry) {
  ambient.push(entry);
  if (RANK[tier.value] < RANK[entry.minTier]) entry.disable();
}

export function disableAmbientAbove(value) {
  for (const a of ambient) {
    if (RANK[a.minTier] > RANK[value] && !a.done) {
      a.done = true;
      a.disable();
    }
  }
}
