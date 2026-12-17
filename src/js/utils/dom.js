/**
 * dom.js — tiny DOM helpers (no framework).
 */

/** Parse an HTML string into a single element. */
export const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

/** Escape untrusted text for interpolation into HTML strings. */
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Bilingual text helper for template strings:
 *   `<h2 ${tt(copy.title.bn, copy.title.en)}></h2>`
 * Renders Bengali now; i18n.apply() swaps in English on toggle.
 */
export const tt = (bn, en) => `data-en="${esc(en)}">${esc(bn)}`;

/** addEventListener that returns an unsubscribe fn. */
export const on = (el, ev, fn, opts) => {
  el.addEventListener(ev, fn, opts);
  return () => el.removeEventListener(ev, fn, opts);
};

/** IntersectionObserver shorthand; callback receives (entry, observer). */
export const io = (targets, cb, opts) => {
  const obs = new IntersectionObserver((entries, o) => entries.forEach((e) => cb(e, o)), opts);
  (Array.isArray(targets) ? targets : [targets]).forEach((t) => obs.observe(t));
  return obs;
};

/** One-shot IO: fires once when the element enters the viewport. */
export const onceVisible = (target, cb, opts = { rootMargin: '0px 0px -8% 0px' }) =>
  io(target, (entry, o) => {
    if (entry.isIntersecting) {
      o.disconnect();
      cb(entry);
    }
  }, opts);

/** Debounce via rAF (for pointer/scroll/resize handlers). */
export const rafThrottle = (fn) => {
  let queued = false;
  let lastArgs;
  return (...args) => {
    lastArgs = args;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...lastArgs);
    });
  };
};

/** window resize, debounced in ms. */
export const onResize = (fn, ms = 200) => {
  let id;
  return on(window, 'resize', () => {
    clearTimeout(id);
    id = setTimeout(fn, ms);
  }, { passive: true });
};

/** Light haptic tick on supporting devices (Android Chrome). */
export const buzz = (ms = 10) => {
  try { navigator.vibrate?.(ms); } catch { /* unsupported — fine */ }
};

/**
 * Prefix a root-absolute public path ('/media/x.jpg') with the Vite base
 * so assets resolve on GitHub Pages project subpaths too.
 */
export const asset = (p) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${p}`;
