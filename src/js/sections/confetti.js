/**
 * confetti.js — petal burst on RSVP success (dynamically imported).
 * One short-lived canvas, capped particle count, cleans itself up.
 */

const COLORS = ['#F2B632', '#E8D08A', '#C9A24B', '#B3122C', '#2F5D3A'];

export function petalBurst(count = 64) {
  const n = Math.min(count, 80); // hard cap
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;z-index:120;pointer-events:none';
  document.body.append(canvas);

  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = innerWidth;
  const hgt = innerHeight;
  canvas.width = w * dpr;
  canvas.height = hgt * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const parts = Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2;
    const sp = 4 + Math.random() * 8;
    return {
      x: w / 2,
      y: hgt * 0.55,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 5,
      s: 4 + Math.random() * 7,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      life: 1,
    };
  });

  const t0 = performance.now();
  (function frame(now) {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, w, hgt);
    let alive = false;
    for (const p of parts) {
      p.vy += 0.16; // gravity
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life = Math.max(0, 1 - t / 2.6);
      if (p.life <= 0) continue;
      alive = true;
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.s * 0.5);
      ctx.bezierCurveTo(p.s * 0.55, -p.s * 0.25, p.s * 0.42, p.s * 0.35, 0, p.s * 0.5);
      ctx.bezierCurveTo(-p.s * 0.42, p.s * 0.35, -p.s * 0.55, -p.s * 0.25, 0, -p.s * 0.5);
      ctx.fill();
      ctx.restore();
    }
    if (alive) requestAnimationFrame(frame);
    else canvas.remove();
  })(t0);
}
