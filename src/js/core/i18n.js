/**
 * i18n.js — বাংলা | EN toggle.
 *
 * Every translatable element carries its English text in `data-en`
 * (see the `tt()` helper in utils/dom.js). Toggling swaps textContent
 * between the original Bengali and data-en, flips <html lang>, and
 * notifies the store so live regions (countdown, pill) can re-render
 * numerals in the right digits.
 */
import { store } from './store.js';

export const i18n = {
  get lang() {
    return store.get('lang') ?? 'bn';
  },

  init() {
    store.set('lang', 'bn');
    document.documentElement.lang = 'bn';
  },

  toggle() {
    this.set(this.lang === 'bn' ? 'en' : 'bn');
  },

  set(lang) {
    store.set('lang', lang);
    document.documentElement.lang = lang;
    this.apply(document);
  },

  /** Swap all [data-en] texts under root to the active language. */
  apply(root = document) {
    const en = this.lang === 'en';
    for (const el of root.querySelectorAll('[data-en]')) {
      if (el.dataset.bn === undefined) el.dataset.bn = el.textContent;
      el.textContent = en ? el.dataset.en : el.dataset.bn;
    }
  },
};
