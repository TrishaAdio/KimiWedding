/**
 * ambient.js — marigold-petal canvas (the only particle system).
 *
 * Budget rules (section 6 of the brief):
 *  · canvas 2D, DPR capped (2 desktop / 1.5 medium)
 *  · ≤ 80 petals desktop HIGH, ≤ 40 mobile HIGH, ≤ 15 MEDIUM, 0 LOW
 *  · paused when off-screen (IntersectionObserver) or tab hidden
 *  · runs on the shared gsap ticker when available (one rAF site-wide)
 *  · unregistered automatically via the ambient registry on downgrade
 */
import { on } from '../utils/dom.js';
import { registerAmbient, tier } from './tier.js';

const COLORS = [
  [242, 182, 50],  // genda
  [232, 208, 138], // rangta
  [201, 162, 75],  // jori
  [179, 18, 44],   // alta (sparse)
];

export class Petals {
  constructor(container, addTick) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'hero__petals';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d');
    this.addTick = addTick;
    this.running = false;
    this.petals = [];
    this.t = 0;
    container.append(this.canvas);

    this.resize = this.resize.bind(this);
    this.resize();
    on(window, 'resize', this.resize, { passive: true });

    // pause off-screen
    this.io = new IntersectionObserver(([e]) => (e.isIntersecting ? this.play() : this.pause()));
    this.io.observe(this.canvas);
    on(document, 'visibilitychange', () => (document.hidden ? this.pause() : this.play()));

    registerAmbient({ minTier: 'medium', disable: () => this.destroy() });
  }

  targetCount() {
    const t = tier.value;
    const mobile = matchMedia('(pointer: coarse)').matches;
    if (t === 'low') return 0;
    if (t === 'medium') return 15;
    return mobile ? 40 : 80;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, tier.value === 'medium' ? 1.5 : 2);
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.spawn();
  }

  spawn() {
    const n = this.targetCount();
    this.petals = Array.from({ length: n }, () => this.makePetal(true));
  }

  makePetal(anyY = false) {
    const c = COLORS[Math.random() < 0.16 ? 3 : (Math.random() * 3) | 0];
    return {
      x: Math.random() * this.w,
      y: anyY ? Math.random() * this.h : -20,
      s: 5 + Math.random() * 8,
      vy: 0.25 + Math.random() * 0.55,
      sway: 0.4 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02,
      rot: Math.random() * Math.PI * 2,
      fill: `rgba(${c[0]},${c[1]},${c[2]},${0.5 + Math.random() * 0.35})`,
    };
  }

  step = (dt = 1) => {
    if (!this.running) return;
    const { ctx, w, h } = this;
    this.t += 0.008 * dt;
    ctx.clearRect(0, 0, w, h);
    for (const p of this.petals) {
      p.y += p.vy * dt;
      p.x += Math.sin(this.t * p.sway + p.phase) * 0.35 * dt;
      p.rot += p.vr * dt;
      if (p.y > h + 24) Object.assign(p, this.makePetal());
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.fill;
      const s = p.s;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.55, -s * 0.25, s * 0.42, s * 0.35, 0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.42, s * 0.35, -s * 0.55, -s * 0.25, 0, -s * 0.5);
      ctx.fill();
      ctx.restore();
    }
  };

  play() {
    if (this.running || !this.petals.length || document.hidden) return;
    this.running = true;
    if (this.addTick) this.removeTick = this.addTick(this.step);
    else {
      let last = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(3, (now - last) / 16.7);
        last = now;
        this.step(dt);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
  }

  pause() {
    this.running = false;
    this.removeTick?.();
    this.removeTick = null;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.pause();
    this.io.disconnect();
    this.canvas.remove();
  }
}
