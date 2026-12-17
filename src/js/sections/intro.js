/**
 * intro.js — A · the "kholo-darwaja" gate.
 * First paint: stroke-drawn gold alpona mandala + double wooden doors.
 * The tap opens the doors (transform-only), starts the music gesture,
 * and releases the hero. Skippable, auto-opens after 9s, Escape works.
 */
import { h, tt, on, buzz } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { audioCtl } from '../core/audio.js';

const C = 2 * Math.PI;

function gateMandala() {
  const petals = Array.from({ length: 12 }, (_, i) => {
    const a = i * 30;
    return `<path class="draw" style="--len:150" d="M100 20 C108 36 108 50 100 64 C92 50 92 36 100 20 Z" transform="rotate(${a} 100 100)"/>`;
  }).join('');
  const dots = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180;
    const x = 100 + 82 * Math.cos(a);
    const y = 100 + 82 * Math.sin(a);
    return `<circle class="draw" style="--len:14" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2"/>`;
  }).join('');
  return `
    <svg class="gate-mandala" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
      <circle class="draw" style="--len:${Math.round(C * 92)}" cx="100" cy="100" r="92"/>
      <circle class="draw" style="--len:${Math.round(C * 70)}" cx="100" cy="100" r="70"/>
      <circle class="draw" style="--len:${Math.round(C * 34)}" cx="100" cy="100" r="34"/>
      ${petals}${dots}
    </svg>`;
}

export default function initIntro(ctx) {
  const { config, store } = ctx;
  const gate = document.getElementById('gate');

  gate.append(
    h(`<div class="gate-doors" aria-hidden="true">
        <div class="gate-door gate-door--l"></div>
        <div class="gate-door gate-door--r"></div>
      </div>`),
    h(`<div class="gate-inner">
        ${gateMandala()}
        <p class="gate-religion" ${tt(config.religionHeader.bn, config.religionHeader.en)}</p>
        <p class="gate-names">
          <span ${tt(config.groom.name.bn, config.groom.name.en)}</span><br/>
          <span aria-hidden="true">${icon('heart', 'inline-heart')}</span><br/>
          <span ${tt(config.bride.name.bn, config.bride.name.en)}</span>
        </p>
        <button class="gate-hint" type="button">
          <strong ${tt(config.copy.gate.hint.bn, config.copy.gate.hint.en)}</strong>
          <small ${tt(config.copy.gate.hintSub.bn, config.copy.gate.hintSub.en)}</small>
        </button>
      </div>`)
  );

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    buzz(12);
    gate.classList.add('is-open');
    audioCtl.unlockAndPlay(); // the one user gesture browsers require
    store.set('gateOpen', true);
    setTimeout(() => gate.remove(), 1400);
  };

  on(gate, 'click', open);
  on(window, 'keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') open();
  });
  // failsafe: never trap the guest behind the gate
  setTimeout(open, 9000);
}
