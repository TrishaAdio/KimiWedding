/**
 * motion.js — animation runtime, loaded only on tiers that can afford it.
 *
 * HIGH   → GSAP + ScrollTrigger + Lenis smooth scroll (one rAF: gsap.ticker).
 * MEDIUM → GSAP + ScrollTrigger on native scroll (no Lenis).
 * LOW    → returns null; sections fall back to CSS reveals via IO.
 *
 * Everything animation-related flows through the ctx built here so the
 * site has ONE rAF loop driving scroll, reveals, pins and the countdown.
 */
import { onResize } from '../utils/dom.js';

export async function createMotion(tierValue) {
  if (tierValue === 'low') return null;

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', overwrite: 'auto' });

  let lenis = null;
  if (tierValue === 'high') {
    const { default: Lenis } = await import('lenis');
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0); // keep scroll + animation on one clock
  }

  // Debounced refresh on resize / orientation change.
  onResize(() => ScrollTrigger.refresh(), 220);

  return {
    gsap,
    ScrollTrigger,
    lenis,
    ease: 'power3.out',
    isHigh: tierValue === 'high',
    isDesktop: matchMedia('(min-width: 54rem)').matches,
  };
}
