/**
 * reveal.js — one consistent reveal system for every section.
 *
 * Two execution paths:
 *  · HIGH/MEDIUM tier → GSAP + ScrollTrigger, transform/opacity only,
 *    once:true (scrubbed pins are set up separately by the sections).
 *  · LOW tier / no GSAP → IntersectionObserver adds `.is-in`;
 *    CSS (base.css @layer reveal) runs the transition.
 *
 * Usage in markup:  <div data-reveal="fade-up|clip|zoom|mask" data-reveal-delay="0.12">
 * Groups:           <div data-reveal-group> children with [data-reveal]
 *                   get an automatic stagger.
 */
import { onceVisible } from './dom.js';

const VARIANTS = {
  'fade-up': { from: { opacity: 0, y: 34 }, to: { opacity: 1, y: 0 } },
  'clip': {
    from: { opacity: 0, clipPath: 'inset(14% 9% 14% 9% round 28px)', scale: 1.045 },
    to: { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1 },
  },
  'zoom': { from: { opacity: 0, scale: 0.9 }, to: { opacity: 1, scale: 1 } },
  'mask': { from: { yPercent: 112 }, to: { yPercent: 0 } },
};

export function reveals(ctx, root) {
  const els = [...root.querySelectorAll('[data-reveal]')];
  if (!els.length) return;

  // group stagger: index within parent group
  const groupIndex = new WeakMap();
  els.forEach((el) => {
    const group = el.closest('[data-reveal-group]');
    if (!group) return;
    const i = groupIndex.get(group) ?? 0;
    el.dataset.revealDelay ??= (i * 0.12).toFixed(2);
    groupIndex.set(group, i + 1);
  });

  if (!ctx.motion) {
    // LOW tier: CSS transition path
    els.forEach((el) => onceVisible(el, () => el.classList.add('is-in')));
    return;
  }

  const { gsap } = ctx.motion;
  for (const el of els) {
    const kind = VARIANTS[el.dataset.reveal] ? el.dataset.reveal : 'fade-up';
    const v = VARIANTS[kind];
    const delay = parseFloat(el.dataset.revealDelay || '0');
    gsap.fromTo(el, v.from, {
      ...v.to,
      duration: kind === 'clip' ? 1.05 : 0.85,
      delay,
      ease: ctx.ease,
      clearProps: 'clipPath,scale,willChange',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  }
}
