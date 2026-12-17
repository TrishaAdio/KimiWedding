/**
 * rsvp.js — I · blessings form.
 * Posts JSON to the configured free backend (Formspree / Apps Script
 * web app — see config). WhatsApp fallback always available. Bengali
 * validation messages, petal-burst success (dynamically imported,
 * skipped on LOW tier).
 */
import { h, tt, esc, on, buzz } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { whatsappUrl } from '../utils/share.js';

export default function initRsvp(ctx) {
  const { config } = ctx;
  const sec = document.getElementById('rsvp');
  const copy = config.copy.rsvp;

  sec.append(
    h(`<div class="container container--narrow">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(copy.title.bn, copy.title.en)}</h2>
          <p class="h-sub-en" style="font-family:var(--font-bn-body); font-style:normal; color:var(--text-soft)" ${tt(copy.subtitle.bn, copy.subtitle.en)}</p>
        </div>
        <div class="rsvp-card" data-reveal="zoom">
          <form class="rsvp-form" novalidate>
            <div class="field">
              <label for="rsvp-name" ${tt(copy.name.bn, copy.name.en)}</label>
              <input id="rsvp-name" name="name" type="text" autocomplete="name" maxlength="60" />
              <p class="err" data-err="name"></p>
            </div>
            <div class="field">
              <label for="rsvp-guests" ${tt(copy.guests.bn, copy.guests.en)}</label>
              <input id="rsvp-guests" name="guests" type="number" inputmode="numeric" min="1" max="10" value="2" />
              <p class="err" data-err="guests"></p>
            </div>
            <div class="field">
              <label ${tt(copy.attending.bn, copy.attending.en)}</label>
              <div class="attend-pills">
                <label><input type="radio" name="attending" value="yes" checked /><span ${tt(copy.yes.bn, copy.yes.en)}</span></label>
                <label><input type="radio" name="attending" value="no" /><span ${tt(copy.no.bn, copy.no.en)}</span></label>
              </div>
            </div>
            <div class="field">
              <label for="rsvp-msg" ${tt(copy.message.bn, copy.message.en)}</label>
              <textarea id="rsvp-msg" name="message" rows="3" maxlength="400"></textarea>
            </div>
            <div class="rsvp-actions">
              <button class="btn btn--solid" type="submit">${icon('check')}<span ${tt(copy.submit.bn, copy.submit.en)}</span></button>
              <a class="btn" data-act="wa" target="_blank" rel="noopener">${icon('whatsapp')}<span ${tt(copy.whatsapp.bn, copy.whatsapp.en)}</span></a>
            </div>
            <p class="err" data-err="generic" role="alert"></p>
          </form>
          <div class="rsvp-success" role="status">
            ${icon('check')}
            <p ${tt(copy.success.bn, copy.success.en)}</p>
          </div>
        </div>
      </div>`)
  );

  reveals(ctx, sec);

  const form = sec.querySelector('.rsvp-form');
  const success = sec.querySelector('.rsvp-success');
  const lang = () => ctx.i18n.lang;

  const formText = () => {
    const fd = new FormData(form);
    const name = String(fd.get('name')).trim();
    const guests = Number(fd.get('guests'));
    const attending = fd.get('attending') === 'yes' ? copy.yes[lang()] : copy.no[lang()];
    const message = String(fd.get('message')).trim();
    return { name, guests, attending, message };
  };

  /* WhatsApp fallback keeps a live pre-fill */
  const waBtn = sec.querySelector('[data-act="wa"]');
  const syncWa = () => {
    const t = formText();
    const text = `💍 ${config.groom.name.bn} ♥ ${config.bride.name.bn} — RSVP\n${copy.name.bn}: ${t.name || '—'}\n${copy.guests.bn}: ${t.guests}\n${copy.attending.bn}: ${t.attending}${t.message ? `\n💌 ${t.message}` : ''}`;
    waBtn.href = whatsappUrl(config.rsvp.whatsappNumber, text);
  };
  syncWa();
  on(form, 'input', syncWa);

  on(form, 'submit', async (e) => {
    e.preventDefault();
    buzz(8);
    const t = formText();
    const errName = sec.querySelector('[data-err="name"]');
    const errGuests = sec.querySelector('[data-err="guests"]');
    const errGeneric = sec.querySelector('[data-err="generic"]');
    errName.textContent = '';
    errGuests.textContent = '';
    errGeneric.textContent = '';

    let ok = true;
    if (!t.name) {
      errName.textContent = copy.errorName[lang()];
      ok = false;
    }
    if (!Number.isFinite(t.guests) || t.guests < 1 || t.guests > 10) {
      errGuests.textContent = copy.errorGuests[lang()];
      ok = false;
    }
    if (!ok) return;

    if (!config.rsvp.endpoint) {
      // no backend configured → WhatsApp is the transport
      window.open(waBtn.href, '_blank', 'noopener');
      celebrate();
      return;
    }

    try {
      const res = await fetch(config.rsvp.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...t, lang: lang(), ts: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      celebrate();
    } catch {
      errGeneric.textContent = copy.errorGeneric[lang()];
    }
  });

  async function celebrate() {
    success.classList.add('is-shown');
    if (ctx.tier.value !== 'low' && !ctx.reducedMotion) {
      const { petalBurst } = await import('./confetti.js');
      petalBurst();
    }
  }
}
