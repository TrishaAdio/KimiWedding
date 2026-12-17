/**
 * lightbox.js — full-screen photo viewer (dynamically imported).
 * Swipe left/right on touch, arrow keys + Escape on keyboard,
 * focus management, Bengali numerals in the counter.
 */
import { h, on, tt, asset } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { toBn } from '../utils/bn.js';

export function openLightbox(ctx, photos, startIndex, returnFocusTo) {
  const copy = ctx.config.copy.a11y;
  let index = startIndex;
  let lenisWasRunning = false;

  const box = h(`<div class="lightbox" role="dialog" aria-modal="true" aria-label="photo viewer">
      <img alt="" />
      <button class="lightbox__btn lightbox__close" type="button" aria-label="${copy.closeLightbox.bn}">${icon('close')}</button>
      <button class="lightbox__btn lightbox__prev" type="button" aria-label="${copy.prevPhoto.bn}">${icon('chevronLeft')}</button>
      <button class="lightbox__btn lightbox__next" type="button" aria-label="${copy.nextPhoto.bn}">${icon('chevronRight')}</button>
      <p class="lightbox__count"></p>
    </div>`);

  const img = box.querySelector('img');
  const count = box.querySelector('.lightbox__count');

  function render() {
    const p = photos[index];
    img.src = asset(p.src);
    img.alt = p.alt[ctx.i18n.lang] ?? p.alt.bn;
    const n = ctx.i18n.lang === 'bn' ? toBn(`${index + 1}/${photos.length}`) : `${index + 1} / ${photos.length}`;
    count.textContent = n;
  }

  const go = (dir) => {
    index = (index + dir + photos.length) % photos.length;
    render();
  };

  function close() {
    offAll.forEach((off) => off());
    box.classList.remove('is-open');
    if (lenisWasRunning) ctx.motion?.lenis?.start();
    document.body.style.overflow = '';
    setTimeout(() => box.remove(), 380);
    returnFocusTo?.focus();
  }

  /* events */
  const offAll = [
    on(box.querySelector('.lightbox__close'), 'click', close),
    on(box.querySelector('.lightbox__prev'), 'click', () => go(-1)),
    on(box.querySelector('.lightbox__next'), 'click', () => go(1)),
    on(box, 'click', (e) => {
      if (e.target === box) close();
    }),
    on(window, 'keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    }),
  ];

  /* swipe */
  let startX = null;
  offAll.push(
    on(box, 'touchstart', (e) => (startX = e.touches[0].clientX), { passive: true }),
    on(box, 'touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) go(dx > 0 ? -1 : 1);
      startX = null;
    }, { passive: true })
  );

  /* lock scroll while open */
  if (ctx.motion?.lenis) {
    lenisWasRunning = true;
    ctx.motion.lenis.stop();
  }
  document.body.style.overflow = 'hidden';

  document.body.append(box);
  render();
  requestAnimationFrame(() => box.classList.add('is-open'));
  box.querySelector('.lightbox__close').focus();
}
