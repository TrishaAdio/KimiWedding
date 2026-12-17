/**
 * icons.js — inline SVG icon set (stroke-based, currentColor).
 * Tiny, reusable, no icon font or sprite request needed.
 */

const wrap = (paths, viewBox = '0 0 24 24') =>
  `<svg viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const ICONS = {
  heart: wrap('<path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5.1 5 7.8 5c1.7 0 3.3.9 4.2 2.3C12.9 5.9 14.5 5 16.2 5 18.9 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z" fill="currentColor" stroke="none"/>'),
  calendar: wrap('<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  clock: wrap('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pin: wrap('<path d="M12 21s-6.5-5.3-6.5-10a6.5 6.5 0 1 1 13 0c0 4.7-6.5 10-6.5 10Z"/><circle cx="12" cy="10.8" r="2.3"/>'),
  phone: wrap('<path d="M5 4h4l1.5 4.5-2.2 1.6a12 12 0 0 0 5.6 5.6l1.6-2.2L20 15v4a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/>'),
  copy: wrap('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  dress: wrap('<path d="M9 4l3 2 3-2 3 4-2.5 2 .5 9h-8l.5-9L6 8l3-4Z"/>'),
  arrowUp: wrap('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  chevronDown: wrap('<path d="M6 9.5l6 6 6-6"/>'),
  chevronLeft: wrap('<path d="M14.5 6l-6 6 6 6"/>'),
  chevronRight: wrap('<path d="M9.5 6l6 6-6 6"/>'),
  close: wrap('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: wrap('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>'),
  download: wrap('<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/>'),
  share: wrap('<path d="M12 15V4M8.5 7L12 3.5 15.5 7"/><path d="M6 12v7a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7"/>'),
  whatsapp: wrap('<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z"/><path d="M9 8.8c-.3 2.5 3.4 6.3 6 6.2l.8-1.6-2.2-1.1-.9.7c-.9-.4-1.8-1.3-2.2-2.2l.7-.9L9 7.7l-.1 1.1Z" fill="currentColor" stroke="none"/>'),
  music: wrap('<path d="M9 18.5V6l11-2v12.5"/><circle cx="6.8" cy="18.5" r="2.3"/><circle cx="17.8" cy="16.5" r="2.3"/>'),
  sparkle: wrap('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" fill="currentColor" stroke="none"/>'),
  car: wrap('<path d="M5 16l1.4-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 2 1.5L19 16"/><rect x="4" y="15.5" width="16" height="4.5" rx="1.5"/><circle cx="8" cy="20" r="1.4"/><circle cx="16" cy="20" r="1.4"/>'),
  train: wrap('<rect x="6" y="3.5" width="12" height="13" rx="2.5"/><path d="M6 10.5h12M9.5 20l-1.5 2M14.5 20l1.5 2M8 16.5h8"/>'),
  users: wrap('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3 2.9-4.7 5.5-4.7s4.9 1.7 5.5 4.7"/><circle cx="16.8" cy="9.3" r="2.5"/><path d="M16 14.6c2.3.1 4 1.6 4.5 4.2"/>'),
  message: wrap('<path d="M4 5.5h16v11H9l-5 4v-15Z"/>'),
  // ceremony icons
  halud: wrap('<circle cx="12" cy="13.5" r="6.5"/><path d="M12 3.5S8.8 7.5 8.8 10a3.2 3.2 0 0 0 6.4 0c0-2.5-3.2-6.5-3.2-6.5Z" fill="currentColor" stroke="none" opacity=".85"/>'),
  sindoor: wrap('<path d="M12 3c3.5 3.8 5.5 6.9 5.5 9.7A5.5 5.5 0 0 1 12 18.3a5.5 5.5 0 0 1-5.5-5.6C6.5 9.9 8.5 6.8 12 3Z"/><path d="M9 21h6"/>'),
  kolshi: wrap('<path d="M9 7.5h6M10 4h4"/><path d="M8.5 7.5c-2 1.4-3.2 3.4-3.2 5.7a6.7 6.7 0 1 0 13.4 0c0-2.3-1.2-4.3-3.2-5.7"/>'),
};

/** Standalone helper: inline icon markup. */
export const icon = (name, cls = '') => ICONS[name].replace('<svg', `<svg class="${cls}"`);
