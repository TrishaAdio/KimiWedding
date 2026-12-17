/**
 * gallery.js — H · photo strip + lightbox.
 * Horizontal scroll-snap strip, lazy-loaded images with explicit
 * dimensions (zero CLS). The lightbox is a dynamic import — guests who
 * never tap a photo never download it.
 */
import { h, tt, esc, on, buzz, asset } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';

export default function initGallery(ctx) {
  const { config } = ctx;
  const sec = document.getElementById('gallery');

  const items = config.gallery
    .map(
      (p, i) => `
      <button class="gallery-item" type="button" data-index="${i}" data-reveal="fade-up"
              aria-label="${esc(p.alt[ctx.i18n.lang] ?? p.alt.bn)}">
        <img src="${asset(p.src)}" alt="${esc(p.alt.bn)}" width="${p.width}" height="${p.height}"
             loading="lazy" decoding="async" />
      </button>`
    )
    .join('');

  sec.append(
    h(`<div class="container">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(config.copy.gallery.title.bn, config.copy.gallery.title.en)}</h2>
        </div>
        <div class="gallery-strip" data-reveal-group>${items}</div>
        <p class="gallery-hint" ${tt('ছবিতে স্পর্শ করুন', 'Tap a photo to view')}</p>
      </div>`)
  );

  reveals(ctx, sec);

  on(sec.querySelector('.gallery-strip'), 'click', async (e) => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;
    buzz(8);
    const { openLightbox } = await import('./lightbox.js');
    openLightbox(ctx, config.gallery, Number(item.dataset.index), item);
  });
}
