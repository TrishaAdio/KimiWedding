/**
 * share.js — WhatsApp / native share helpers.
 */

/** wa.me deep link with a pre-filled message (works everywhere). */
export const whatsappUrl = (phone, text) =>
  `https://wa.me/${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

/**
 * Best-effort share: native share sheet when available (phones),
 * otherwise WhatsApp web link in a new tab.
 */
export async function shareInvitation({ text, url }) {
  const full = `${text} ${url}`;
  if (navigator.share) {
    try {
      await navigator.share({ text: full });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  window.open(whatsappUrl('', full), '_blank', 'noopener');
  return 'whatsapp';
}

/** Copy text with a clipboard-API fallback for in-app browsers. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}
