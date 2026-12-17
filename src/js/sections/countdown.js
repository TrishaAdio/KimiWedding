/**
 * countdown.js — D · live countdown to the শুভ লগ্ন.
 *
 *  · Drift-free: every tick recomputes from the target timestamp with
 *    Date.now() (no accumulated interval); tab-hidden pauses rAF and
 *    resyncs automatically on return.
 *  · Rolling digits: per-digit strips translated with transform only;
 *    only changed digits re-render. Bengali numerals in BN mode.
 *  · States: before → counting; during the lagna window → "চলছে";
 *    after → thank-you state. aria-live is throttled (minute changes).
 *  · Runs on the shared gsap ticker when available (one rAF site-wide).
 */
import { h, tt, esc, on } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { toBn, numerify, pad2 } from '../utils/bn.js';
import { downloadIcs, googleCalUrl } from '../utils/ics.js';

const LIVE_WINDOW_MS = 5.5 * 60 * 60 * 1000; // lagna → end of ceremony

export default function initCountdown(ctx) {
  const { config, store, motion } = ctx;
  const sec = document.getElementById('countdown');
  const copy = config.copy.countdown;
  const target = new Date(config.countdownTarget).getTime();
  const biye = config.events.find((e) => e.id === 'biye') ?? config.events[0];

  const unitDefs = [
    ['days', copy.days],
    ['hours', copy.hours],
    ['minutes', copy.minutes],
    ['seconds', copy.seconds],
  ];

  sec.append(
    h(`<div class="smoke" aria-hidden="true"></div>`),
    h(`<span class="diya-glow" style="left:12%; top:18%" aria-hidden="true"></span>`),
    h(`<span class="diya-glow" style="right:14%; top:26%; animation-delay:-1.2s" aria-hidden="true"></span>`),
    h(`<span class="diya-glow" style="left:20%; bottom:16%; animation-delay:-0.7s" aria-hidden="true"></span>`),
    h(`<span class="diya-glow" style="right:22%; bottom:22%; animation-delay:-1.9s" aria-hidden="true"></span>`),
    h(`<div class="container container--narrow cd">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(copy.title.bn, copy.title.en)}</h2>
        </div>
        <div class="cd__units" data-reveal="fade-up" role="timer" aria-label="${esc(copy.title.bn)}"></div>
        <p class="cd__state" hidden></p>
        <p class="cd__soon" hidden></p>
        <div class="cd__actions" data-reveal="fade-up">
          <button class="btn btn--on-night" type="button" data-act="ics">${icon('calendar')}<span ${tt(copy.addToCalendar.bn, copy.addToCalendar.en)}</span></button>
          <a class="btn btn--on-night" target="_blank" rel="noopener" data-act="gcal">${icon('calendar')} Google Calendar</a>
        </div>
        <p class="visually-hidden" aria-live="polite" data-live></p>
      </div>`)
  );

  reveals(ctx, sec);

  /* ── digit columns ── */
  const unitsEl = sec.querySelector('.cd__units');
  const stateEl = sec.querySelector('.cd__state');
  const liveEl = sec.querySelector('[data-live]');
  const lang = () => ctx.i18n.lang;

  // unit → { cols: [{strip, digit}], labelEl }
  const units = new Map();

  function buildUnits() {
    unitsEl.innerHTML = '';
    units.clear();
    const digits = (d) => (lang() === 'bn' ? toBn('0123456789') : '0123456789').split('');
    for (const [key, label] of unitDefs) {
      const colCount = key === 'days' ? 3 : 2;
      const cols = Array.from({ length: colCount }, () => {
        const strip = `<div class="cd__strip">${digits().map((d) => `<span>${d}</span>`).join('')}</div>`;
        return `<div class="cd__col">${strip}</div>`;
      }).join('');
      const el = h(`<div class="cd__unit" data-unit="${key}">
        <div class="cd__digits">${cols}</div>
        <p class="cd__label" ${tt(label.bn, label.en)}</p>
      </div>`);
      unitsEl.append(el);
      units.set(key, [...el.querySelectorAll('.cd__strip')].map((strip) => ({ strip, digit: -1 })));
    }
  }

  function setCol(col, d) {
    if (col.digit === d) return; // animate only changed digits
    col.digit = d;
    col.strip.style.transform = `translateY(${-d * 1.1}em)`;
  }

  /* ── calendar actions ── */
  const calEvent = {
    title: `${config.groom.name.en} & ${config.bride.name.en} — ${biye.title.en}`,
    description: config.invitation.closing.en,
    location: biye.venue.address.en,
    start: biye.start,
    end: biye.end,
  };
  sec.querySelector('[data-act="gcal"]').href = googleCalUrl(calEvent);
  on(sec.querySelector('[data-act="ics"]'), 'click', () => downloadIcs('subho-bibaho.ics', calEvent));

  /* ── ticking ── */
  let lastMinute = -1;
  let done = false;

  function tick() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0 && !done) {
      done = true;
      const live = now - target < LIVE_WINDOW_MS;
      stateEl.hidden = false;
      stateEl.textContent = live ? copy.live[lang()] : copy.done[lang()];
      unitsEl.hidden = true;
      store.set('cdDone', true);
      return;
    }
    if (diff <= 0) return;

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const minutes = Math.floor(diff / 60000) % 60;
    const seconds = Math.floor(diff / 1000) % 60;

    const dStr = String(days).padStart(3, '0');
    units.get('days').forEach((col, i) => setCol(col, +dStr[i]));
    const hStr = pad2(hours);
    units.get('hours').forEach((col, i) => setCol(col, +hStr[i]));
    const mStr = pad2(minutes);
    units.get('minutes').forEach((col, i) => setCol(col, +mStr[i]));
    const sStr = pad2(seconds);
    units.get('seconds').forEach((col, i) => setCol(col, +sStr[i]));

    // compact text for the floating pill + throttled aria announcement
    if (minutes !== lastMinute) {
      lastMinute = minutes;
      const L = lang();
      const compact = `${numerify(days, L)}${copy.days[L][0]} ${numerify(pad2(hours), L)}${copy.hours[L][0]} ${numerify(pad2(minutes), L)}${copy.minutes[L][0]}`;
      store.set('cdText', compact);
      liveEl.textContent = `${copy.title[L]}: ${numerify(days, L)} ${copy.days[L]}, ${numerify(hours, L)} ${copy.hours[L]}, ${numerify(minutes, L)} ${copy.minutes[L]}`;
    }
  }

  buildUnits();
  tick();

  // one shared rAF: gsap ticker on motion tiers, own rAF on LOW
  if (motion) {
    motion.gsap.ticker.add(tick);
  } else {
    const loop = () => {
      tick();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // language switch → rebuild digit strips in the right numerals
  store.subscribe('lang', () => {
    buildUnits();
    lastMinute = -1;
    tick();
  });
}
