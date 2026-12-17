/**
 * store.js — minimal global state with pub/sub.
 * Holds: tier, lang, gateOpen, playing, countdown remaining.
 */

const state = Object.create(null);
const subs = new Map(); // key → Set<fn>

export const store = {
  get(key) {
    return state[key];
  },
  set(key, value) {
    if (state[key] === value) return;
    state[key] = value;
    subs.get(key)?.forEach((fn) => fn(value));
    subs.get('*')?.forEach((fn) => fn(key, value));
  },
  subscribe(key, fn) {
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(fn);
    return () => subs.get(key)?.delete(fn);
  },
};
