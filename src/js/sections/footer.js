/**
 * footer.js — J · site chrome: top bar, footer, floating UI.
 * Top bar: monogram, anchor nav, বাংলা | EN toggle.
 * Footer: closing line, contacts, credit, back-to-top.
 * Floating: music FAB + compact countdown pill (appears past the hero).
 */
import { h, tt, esc, on, io, buzz } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { audioCtl } from '../core/audio.js';

export default function initChrome(ctx) {
  const { config, store, i18n, motion } = ctx;
  const copy = config.copy;

  /* ── top bar ── */
  const topbar = document.getElementById('topbar');
  const navItems = [
    ['card', copy.nav.card],
    ['couple', copy.nav.couple],
    ['events', copy.nav.events],
    ['venue', copy.nav.venue],
    ['gallery', copy.nav.gallery],
    ['rsvp', copy.nav.rsvp],
  ];
  topbar.append(
    h(`<a class="topbar__mono" href="#hero" aria-label="home">${esc(config.groom.monogram.bn)}${icon('heart', 'inline-heart')}${esc(config.bride.monogram.bn)}</a>`),
    h(`<nav class="topbar__nav" aria-label="${esc(copy.a11y.mainNav.bn)}">
        ${navItems.map(([id, label]) => `<a href="#${id}" ${tt(label.bn, label.en)}</a>`).join('')}
      </nav>`),
    h(`<button class="lang-toggle" type="button" aria-label="Switch language">EN</button>`)
  );
  topbar.hidden = false;

  const langBtn = topbar.querySelector('.lang-toggle');
  on(langBtn, 'click', () => {
    buzz(6);
    i18n.toggle();
    langBtn.textContent = i18n.lang === 'bn' ? 'EN' : 'বাংলা';
  });

  /* smooth anchor scrolling via Lenis when present */
  on(topbar, 'click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (motion?.lenis) motion.lenis.scrollTo(target, { offset: -56 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });

  /* ── footer ── */
  const footer = document.getElementById('footer');
  const c = config.contacts;
  footer.append(
    h(`<div class="lal-paar" aria-hidden="true" style="position:absolute; top:0; left:0; right:0"></div>`),
    h(`<button class="back-top" type="button" aria-label="${esc(copy.footer.backToTop.bn)}">${icon('arrowUp')}</button>`),
    h(`<div class="container">
        <p class="orn-kicker" style="justify-content:center; display:flex">${icon('sparkle')}</p>
        <p class="footer__closing" ${tt(config.invitation.closing.bn, config.invitation.closing.en)}</p>
        <p class="footer__names">${esc(config.groom.name.bn)} ${icon('heart', 'inline-heart')} ${esc(config.bride.name.bn)}</p>
        <div class="footer__contacts">
          <p><span ${tt(c.groomSide.label.bn, c.groomSide.label.en)}</span>: <a href="tel:${c.groomSide.phone.replace(/\s/g, '')}">${esc(c.groomSide.phone)}</a></p>
          <p><span ${tt(c.brideSide.label.bn, c.brideSide.label.en)}</span>: <a href="tel:${c.brideSide.phone.replace(/\s/g, '')}">${esc(c.brideSide.phone)}</a></p>
        </div>
        <p class="footer__credit"><span ${tt(copy.footer.madeWith.bn, copy.footer.madeWith.en)}</span> ${icon('heart', 'inline-heart')} · Sabeki Daker Saaj</p>
      </div>`)
  );

  on(footer.querySelector('.back-top'), 'click', () => {
    buzz(6);
    if (motion?.lenis) motion.lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── floating UI ── */
  const floaters = document.getElementById('floaters');
  floaters.append(
    h(`<button class="music-fab" type="button" aria-pressed="false" aria-label="${esc(copy.a11y.musicOn.bn)}">
        <span class="music-fab__eq" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>`),
    h(`<a class="cd-pill" href="#countdown" aria-label="${esc(copy.countdown.title.bn)}">
        ${icon('heart')}<span data-pill-label ${tt(copy.footer.countdownSoon.bn, copy.footer.countdownSoon.en)}</span>
        <strong data-pill-text></strong>
      </a>`)
  );
  floaters.hidden = false;

  const fab = floaters.querySelector('.music-fab');
  on(fab, 'click', () => {
    buzz(6);
    audioCtl.toggle();
  });
  store.subscribe('playing', (p) => {
    fab.classList.toggle('is-playing', p);
    fab.setAttribute('aria-pressed', String(p));
    fab.setAttribute('aria-label', p ? copy.a11y.musicOff[i18n.lang] : copy.a11y.musicOn[i18n.lang]);
  });
  store.subscribe('musicAvailable', (ok) => {
    if (!ok) fab.remove();
  });

  /* countdown pill: text from the countdown module, visibility by hero IO */
  const pill = floaters.querySelector('.cd-pill');
  const pillText = pill.querySelector('[data-pill-text]');
  pillText.textContent = store.get('cdText') ?? ''; // pick up the value set before subscribe
  store.subscribe('cdText', (text) => (pillText.textContent = text));
  store.subscribe('cdDone', () => pill.remove());
  let heroOut = false;
  io(document.getElementById('hero'), (entry) => {
    heroOut = !entry.isIntersecting;
    pill.classList.toggle('is-visible', heroOut && !!store.get('gateOpen') && !store.get('cdDone'));
  }, { threshold: 0.12 });
  store.subscribe('gateOpen', () => {
    pill.classList.toggle('is-visible', heroOut);
    topbar.classList.add('is-visible');
  });
  on(pill, 'click', (e) => {
    e.preventDefault();
    const target = document.getElementById('countdown');
    if (motion?.lenis) motion.lenis.scrollTo(target, { offset: -56 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });
}
