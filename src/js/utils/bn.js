/**
 * bn.js — Bengali numeral helpers.
 * In Bengali mode the UI uses ০১২৩৪৫৬৭৮৯; English mode uses 0–9.
 */

const BN_DIGITS = { 0: '০', 1: '১', 2: '২', 3: '৩', 4: '৪', 5: '৫', 6: '৬', 7: '৭', 8: '৮', 9: '৯' };

/** Convert the ASCII digits in a string to Bengali digits. */
export const toBn = (str) => String(str).replace(/[0-9]/g, (d) => BN_DIGITS[d]);

/** Render a number string in the active language's digits. */
export const numerify = (str, lang) => (lang === 'bn' ? toBn(str) : String(str));

/** Zero-pad to 2 digits (before numerify). */
export const pad2 = (n) => String(n).padStart(2, '0');
