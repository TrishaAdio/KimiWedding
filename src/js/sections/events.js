/**
 * events.js — F · ceremony schedule.
 * Stagger-revealed cards; the next upcoming ceremony gets the glowing
 * "পরবর্তী অনুষ্ঠান" badge. Each card: directions + .ics calendar.
 */
import { h, tt, esc, on, buzz } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { downloadIcs } from '../utils/ics.js';

function mapsUrl(venue) {
  if (venue.lat && venue.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.query)}`;
}

export default function initEvents(ctx) {
  const { config } = ctx;
  const sec = document.getElementById('events');
  const copy = config.copy.events;
  const now = Date.now();

  const nextUp = config.events
    .filter((e) => new Date(e.start).getTime() > now)
    .sort((a, b) => new Date(a.start) - new Date(b.start))[0]?.id;

  const cards = config.events
    .map(
      (e) => `
      <article class="event-card" data-reveal="fade-up" data-event="${esc(e.id)}">
        ${e.id === nextUp ? `<span class="event-card__badge" ${tt(copy.nextUp.bn, copy.nextUp.en)}</span>` : ''}
        <div class="event-card__icon">${icon(e.icon)}</div>
        <h3 ${tt(e.title.bn, e.title.en)}</h3>
        <p class="event-card__row">${icon('calendar')}<span><span ${tt(e.date.bn, e.date.en)}</span> · <span ${tt(e.bengaliDate.bn, e.bengaliDate.en)}</span></span></p>
        <p class="event-card__row">${icon('clock')}<span ${tt(e.time.bn, e.time.en)}</span></p>
        <p class="event-card__row">${icon('pin')}<span><strong ${tt(e.venue.name.bn, e.venue.name.en)}</strong><br/><span ${tt(e.venue.address.bn, e.venue.address.en)}</span></span></p>
        <p class="event-card__dress">${icon('dress')}<span ${tt(e.dress.bn, e.dress.en)}</span></p>
        <p class="event-card__note" ${tt(e.note.bn, e.note.en)}</p>
        <div class="event-card__actions">
          <a class="btn" href="${mapsUrl(e.venue)}" target="_blank" rel="noopener">${icon('pin')}<span ${tt(copy.directions.bn, copy.directions.en)}</span></a>
          <button class="btn" type="button" data-act="ics" data-id="${esc(e.id)}">${icon('calendar')}<span ${tt(copy.addToCalendar.bn, copy.addToCalendar.en)}</span></button>
        </div>
      </article>`
    )
    .join('');

  sec.append(
    h(`<div class="container">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(copy.title.bn, copy.title.en)}</h2>
        </div>
        <div class="events-grid" data-reveal-group>${cards}</div>
      </div>`)
  );

  reveals(ctx, sec);

  on(sec, 'click', (e) => {
    const btn = e.target.closest('[data-act="ics"]');
    if (!btn) return;
    buzz(8);
    const ev = config.events.find((x) => x.id === btn.dataset.id);
    downloadIcs(`${ev.id}.ics`, {
      title: `${config.groom.name.en} & ${config.bride.name.en} — ${ev.title.en}`,
      description: ev.note.en,
      location: ev.venue.address.en,
      start: ev.start,
      end: ev.end,
    });
  });
}
