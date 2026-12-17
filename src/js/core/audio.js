/**
 * audio.js — background music (shehnai-style instrumental).
 *
 * Privacy/performance rules: preload="none", created lazily, starts only
 * after the guest taps the intro gate (a real user gesture), and the
 * floating button toggles mute. If the file is missing/unsupported the
 * button hides itself — the site must work in total silence too.
 */
import { store } from './store.js';

export const audioCtl = {
  el: null,
  available: true,
  unlocked: false,

  init(src, volume = 0.45) {
    this.el = new Audio();
    this.el.src = src;
    this.el.loop = true;
    this.el.preload = 'none';
    this.el.volume = volume;
    this.el.addEventListener('error', () => {
      this.available = false;
      store.set('musicAvailable', false);
    });
    store.set('musicAvailable', true);
    store.set('playing', false);
  },

  /** Called from the gate tap — the one guaranteed user gesture. */
  unlockAndPlay() {
    if (!this.el || !this.available) return;
    this.unlocked = true;
    this.el.play()
      .then(() => store.set('playing', true))
      .catch(() => store.set('playing', false)); // blocked → guest can use the FAB
  },

  toggle() {
    if (!this.el || !this.available) return;
    if (store.get('playing')) {
      this.el.pause();
      store.set('playing', false);
    } else {
      this.el.play()
        .then(() => store.set('playing', true))
        .catch(() => store.set('playing', false));
    }
  },
};
