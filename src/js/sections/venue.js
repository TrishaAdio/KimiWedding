/**
 * venue.js — G · venue + Google Map.
 *
 * PERFORMANCE: the heavy Maps iframe never loads eagerly. A styled
 * facade (SVG-ish CSS pattern + pin + button) sits in its place; the
 * iframe is injected only when the section nears the viewport
 * (IntersectionObserver, rootMargin 300px) or the guest taps the
 * button. LOW tier: tap only.
 *
 * Event-wise tabs switch venue (biye has full details; the other
 * ceremonies show their own address).
 */
import { h, tt, esc, on, buzz } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { copyText } from '../utils/share.js';
import { io } from '../utils/dom.js';

export default function initVenue(ctx) {
  const { config } = ctx;
  const sec = document.getElementById('venue');
  const copy = config.copy.venue;
  const main = config.venue;

  /* per-event venue detail: main event gets the full fact sheet */
  const venues = config.events.map((e) => ({
    id: e.id,
    tab: e.title,
    name: e.venue.name,
    address: e.venue.address,
    lat: e.venue.lat,
    lng: e.venue.lng,
    query: e.venue.query,
    detailed: e.id === 'biye',
  }));

  sec.append(
    h(`<div class="smoke" aria-hidden="true"></div>`),
    h(`<div class="container">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(copy.title.bn, copy.title.en)}</h2>
        </div>
        <div class="venue-tabs" role="tablist" data-reveal="fade-up"></div>
        <div class="venue-grid" data-reveal="fade-up">
          <div class="venue-info"></div>
          <div class="map-shell"></div>
        </div>
      </div>`)
  );

  const tabsEl = sec.querySelector('.venue-tabs');
  const infoEl = sec.querySelector('.venue-info');
  const mapShell = sec.querySelector('.map-shell');
  let loadedMapFor = null;
  let mapObs = null;

  const mapsOpenUrl = (v) =>
    v.lat && v.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(v.query)}`;

  const embedUrl = (v) =>
    v.lat && v.lng
      ? `https://www.google.com/maps?q=${v.lat},${v.lng}&z=16&output=embed`
      : `https://www.google.com/maps?q=${encodeURIComponent(v.query)}&z=15&output=embed`;

  function loadMap(v) {
    if (loadedMapFor === v.id) return;
    loadedMapFor = v.id;
    mapShell.innerHTML = '';
    mapShell.append(
      h(`<iframe class="map-frame" title="Map — ${esc(v.name.en)}"
           src="${embedUrl(v)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
           allowfullscreen></iframe>`)
    );
  }

  function facade(v) {
    loadedMapFor = null;
    mapObs?.disconnect();
    mapShell.innerHTML = '';
    const f = h(`<div class="map-facade">
        <div>${icon('pin', 'map-facade__pin')}</div>
        <button class="btn btn--on-night map-facade__cta" type="button">${icon('pin')}<span ${tt(copy.showMap.bn, copy.showMap.en)}</span></button>
      </div>`);
    mapShell.append(f);
    on(f.querySelector('button'), 'click', () => loadMap(v));
    // pre-load when approaching the viewport (except LOW tier)
    if (ctx.tier.value !== 'low') {
      mapObs = io(mapShell, (entry, obs) => {
        if (entry.isIntersecting) {
          obs.disconnect();
          loadMap(v);
        }
      }, { rootMargin: '300px' });
    }
  }

  function renderInfo(v) {
    const facts = v.detailed
      ? `
        <p class="venue-fact">${icon('pin')}<span><strong ${tt(copy.landmark.bn, copy.landmark.en)}</strong><span ${tt(main.landmark.bn, main.landmark.en)}</span></span></p>
        <p class="venue-fact">${icon('car')}<span><strong ${tt(copy.parking.bn, copy.parking.en)}</strong><span ${tt(main.parking.bn, main.parking.en)}</span></span></p>
        <p class="venue-fact">${icon('train')}<span><strong ${tt(copy.transport.bn, copy.transport.en)}</strong><span ${tt(main.transport.bn, main.transport.en)}</span></span></p>
        <p class="venue-fact">${icon('phone')}<span><strong ${tt(copy.phone.bn, copy.phone.en)}</strong><a href="tel:${main.phone.replace(/\s/g, '')}">${esc(main.phone)}</a></span></p>`
      : '';
    infoEl.innerHTML = `
      <h3 ${tt(v.name.bn, v.name.en)}</h3>
      <p class="venue-info__addr" ${tt(v.address.bn, v.address.en)}</p>
      ${facts}
      <div class="venue-actions">
        <a class="btn btn--solid" href="${mapsOpenUrl(v)}" target="_blank" rel="noopener">${icon('pin')}<span ${tt(copy.openInMaps.bn, copy.openInMaps.en)}</span></a>
        <button class="btn btn--on-night" type="button" data-act="copy">${icon('copy')}<span ${tt(copy.copyAddress.bn, copy.copyAddress.en)}</span></button>
        ${v.detailed ? `<a class="btn btn--on-night" href="tel:${main.phone.replace(/\s/g, '')}">${icon('phone')}<span ${tt(copy.callVenue.bn, copy.callVenue.en)}</span></a>` : ''}
      </div>`;

    on(infoEl.querySelector('[data-act="copy"]'), 'click', async (e) => {
      buzz(8);
      const ok = await copyText(v.address[ctx.i18n.lang] ?? v.address.bn);
      const span = e.currentTarget.querySelector('span');
      if (ok && span) {
        const prev = span.textContent;
        span.textContent = copy.copied[ctx.i18n.lang];
        setTimeout(() => (span.textContent = prev), 1800);
      }
    });
  }

  venues.forEach((v, i) => {
    const tab = h(`<button class="venue-tab" role="tab" aria-selected="${i === 1 ? 'true' : 'false'}" data-id="${esc(v.id)}">
      <span ${tt(v.tab.bn, v.tab.en)}</span></button>`);
    on(tab, 'click', () => select(v.id));
    tabsEl.append(tab);
  });

  function select(id) {
    const v = venues.find((x) => x.id === id);
    tabsEl.querySelectorAll('.venue-tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.id === id)));
    renderInfo(v);
    facade(v);
    ctx.i18n.apply(sec); // re-rendered markup starts in BN — re-apply active language
  }

  select('biye'); // the wedding venue is the default tab
  reveals(ctx, sec);
}
