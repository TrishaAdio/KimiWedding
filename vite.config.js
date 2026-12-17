/**
 * vite.config.js
 * - Injects SEO/OG/JSON-LD from src/data/wedding.config.js into index.html
 *   at build time (single source of truth, static meta for link previews).
 * - Code-splits vendor animation libs so LOW-tier devices never download them.
 */
import { defineConfig } from 'vite';
import wedding from './src/data/wedding.config.js';

const esc = (s) => String(s).replace(/"/g, '&quot;');

function jsonLd() {
  const events = wedding.events.map((e) => ({
    '@type': 'Event',
    name: `${wedding.groom.name.en} & ${wedding.bride.name.en} — ${e.title.en}`,
    startDate: e.start,
    endDate: e.end,
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: e.venue.name.en,
      address: e.venue.address.en,
      ...(e.venue.lat ? { geo: { '@type': 'GeoCoordinates', latitude: e.venue.lat, longitude: e.venue.lng } } : {}),
    },
    description: e.note.en,
  }));
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': events,
  });
}

const tokens = {
  META_TITLE: esc(wedding.meta.title.bn),
  META_DESC: esc(wedding.meta.description.bn),
  OG_TITLE_EN: esc(wedding.meta.title.en),
  OG_DESC_EN: esc(wedding.meta.description.en),
  OG_URL: wedding.meta.url,
  OG_IMAGE: wedding.meta.url.replace(/\/$/, '') + wedding.meta.ogImage,
  ROBOTS: wedding.meta.noindex ? 'noindex, nofollow' : 'index, follow',
  THEME: wedding.meta.theme === 'auto' ? 'auto' : 'light',
  JSONLD: jsonLd(),
  BASE: process.env.VITE_BASE ?? '/KimiWedding/', // GitHub Pages project subpath
};

export default defineConfig({
  // Project Pages serve from /<repo>/ — override with VITE_BASE='/' for root domains.
  base: process.env.VITE_BASE ?? '/KimiWedding/',
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          // Loaded via dynamic import() only on HIGH/MEDIUM tiers.
          gsap: ['gsap', 'gsap/ScrollTrigger'],
          lenis: ['lenis'],
        },
      },
    },
  },
  plugins: [
    {
      name: 'inject-wedding-config',
      enforce: 'pre',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html.replace(/%(\w+)%/g, (m, key) => tokens[key] ?? m).replaceAll('__BASE__', tokens.BASE);
        },
      },
    },
    {
      // fonts.css (public-dir fonts) can't use import.meta.env — bake the base
      // in before Vite's CSS URL resolver sees it.
      name: 'bake-base-into-css',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('.css') && code.includes('__BASE__')) {
          return code.replaceAll('__BASE__', tokens.BASE);
        }
      },
    },
  ],
});
