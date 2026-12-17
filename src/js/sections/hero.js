/**
 * hero.js — B · full-viewport hero.
 * Chalchitra arch line-work behind the names, masked-line name reveal,
 * gold particles + parallax on capable tiers, guest personalisation.
 *
 * The whole entrance waits for the gate (store 'gateOpen'); on LOW tier
 * everything is simply visible — choreography is progressive enhancement.
 */
import { h, tt, esc } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { Petals } from '../core/ambient.js';
import { registerAmbient } from '../core/tier.js';

/* Chalchitra: large semicircular arch with kalka + lotus line-work. */
function chalchitraSvg() {
  const cx = 300;
  const base = 310;
  const arcs = [292, 252, 212, 172, 132].map(
    (r) => `<path d="M${cx - r} ${base} A${r} ${r} 0 0 1 ${cx + r} ${base}"/>`
  );
  const spokes = [];
  for (let a = 12; a < 180; a += 12) {
    const rad = (a * Math.PI) / 180;
    spokes.push(
      `<path d="M${(cx + 132 * Math.cos(rad)).toFixed(1)} ${(base - 132 * Math.sin(rad)).toFixed(1)} L${(cx + 292 * Math.cos(rad)).toFixed(1)} ${(base - 292 * Math.sin(rad)).toFixed(1)}"/>`
    );
  }
  const kalkas = [];
  for (let a = 15; a < 180; a += 30) {
    const rad = (a * Math.PI) / 180;
    const x = (cx + 272 * Math.cos(rad)).toFixed(1);
    const y = (base - 272 * Math.sin(rad)).toFixed(1);
    kalkas.push(
      `<path d="M${x} ${y} c7 -2 11 3 9 9 c-2 6 -10 7 -13 2 c-2 -4 1 -9 4 -11 Z" transform="rotate(${90 - a} ${x} ${y})"/>`
    );
  }
  const lotus = [];
  for (let a = 0; a < 180; a += 18) {
    const rad = (a * Math.PI) / 180;
    const x1 = (cx + 172 * Math.cos(rad)).toFixed(1);
    const y1 = (base - 172 * Math.sin(rad)).toFixed(1);
    const x2 = (cx + 212 * Math.cos(rad)).toFixed(1);
    const y2 = (base - 212 * Math.sin(rad)).toFixed(1);
    const mx = (cx + 200 * Math.cos(rad)).toFixed(1);
    const my = (base - 200 * Math.sin(rad)).toFixed(1);
    lotus.push(`<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}"/>`);
  }
  return `<svg class="chalchitra" viewBox="0 0 600 320" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
    ${arcs.join('')}${spokes.join('')}${kalkas.join('')}${lotus.join('')}
  </svg>`;
}

export default function initHero(ctx) {
  const { config, store, motion } = ctx;
  const sec = document.getElementById('hero');

  const guest = new URLSearchParams(location.search).get('guest')?.slice(0, 40);

  sec.append(
    h(`<div class="hero__layers">${chalchitraSvg()}</div>`),
    h(`<div class="hero__inner container">
        <p class="hero__religion" ${tt(config.religionHeader.bn, config.religionHeader.en)}</p>
        <p class="hero__title foil-text" ${tt(config.copy.hero.shubhoBibaho.bn, config.copy.hero.shubhoBibaho.en)}</p>
        <h1 class="hero__names">
          <span class="mask-line"><span ${tt(config.groom.name.bn, config.groom.name.en)}</span></span>
          <span class="amp mask-line"><span ${tt('ও', '&')}</span></span>
          <span class="mask-line"><span ${tt(config.bride.name.bn, config.bride.name.en)}</span></span>
        </h1>
        <p class="hero__names-en en-display">${esc(config.groom.name.en)} · ${esc(config.bride.name.en)}</p>
        <div class="hero__dates">
          <p class="hero__date-bn" ${tt(config.copy.hero.dateLine.bn, config.copy.hero.dateLine.en)}</p>
          <p class="hero__date-cal" ${tt(config.bengaliDate.bn, config.bengaliDate.en)}</p>
        </div>
        ${guest ? `<p class="hero__guest">${esc(config.guestGreeting.bn(guest))}</p>` : ''}
      </div>`),
    h(`<div class="hero__scroll" aria-hidden="true">
        <span ${tt(config.copy.hero.scroll.bn, config.copy.hero.scroll.en)}</span>
        ${icon('chevronDown')}
      </div>`)
  );

  /* ── ambient: petals + parallax (tier-gated) ── */
  const layers = sec.querySelector('.hero__layers');
  if (ctx.tier.value !== 'low' && !ctx.reducedMotion) {
    const addTick = motion
      ? (fn) => {
          motion.gsap.ticker.add(fn);
          return () => motion.gsap.ticker.remove(fn);
        }
      : null;
    new Petals(layers, addTick);
  }

  if (motion?.isHigh) {
    const chal = sec.querySelector('.chalchitra');
    const tween = motion.gsap.to(chal, {
      yPercent: 22,
      opacity: 0.18,
      ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true },
    });
    registerAmbient({ minTier: 'high', disable: () => tween.scrollTrigger?.kill() });
  }

  /* ── entrance choreography, released by the gate ── */
  const playIntro = () => {
    if (!motion) return; // LOW tier: static, already visible
    const { gsap } = motion;
    const tl = gsap.timeline({ defaults: { ease: ctx.ease } });

    // 1 · stroke-draw the chalchitra
    const paths = sec.querySelectorAll('.chalchitra path');
    paths.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
    });
    tl.to(paths, { strokeDashoffset: 0, duration: 1.5, stagger: 0.015, ease: 'power2.inOut' }, 0);

    // 2 · masked line reveal for the names
    const nameLines = sec.querySelectorAll('.hero__names .mask-line > span');
    tl.fromTo(nameLines, { yPercent: 112 }, { yPercent: 0, duration: 1.05, stagger: 0.14 }, 0.35);

    // 3 · supporting copy fades up
    const soft = sec.querySelectorAll('.hero__religion, .hero__title, .hero__names-en, .hero__dates, .hero__guest, .hero__scroll');
    tl.fromTo(soft, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.09 }, 0.55);
  };

  if (store.get('gateOpen')) playIntro();
  else store.subscribe('gateOpen', playIntro);
}
