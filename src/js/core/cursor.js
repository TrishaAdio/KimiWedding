/**
 * cursor.js — soft gold cursor follower.
 * Desktop fine-pointer + HIGH tier only; never on touch.
 */
import { on } from '../utils/dom.js';
import { registerAmbient } from './tier.js';

export function initCursor(ctx) {
  if (!ctx.motion?.isHigh) return;
  if (!matchMedia('(pointer: fine)').matches) return;

  const dot = document.createElement('div');
  dot.className = 'cursor';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.append(dot, ring);

  const { gsap } = ctx.motion;
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.38, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.38, ease: 'power3.out' });

  const off = on(window, 'pointermove', (e) => {
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  }, { passive: true });

  registerAmbient({
    minTier: 'high',
    disable: () => {
      off();
      dot.remove();
      ring.remove();
    },
  });
}
