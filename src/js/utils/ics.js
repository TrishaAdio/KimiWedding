/**
 * ics.js — calendar exports (.ics download + Google Calendar link).
 * Times are converted from the config's +05:30 ISO strings to UTC
 * so the file imports correctly in every calendar app.
 */

const toUtcStamp = (iso) => {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

const icsEscape = (s) => String(s).replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

export function buildIcs({ title, description, location, start, end }) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sabeki Daker Saaj//Wedding//BN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@wedding`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcStamp(start)}`,
    `DTEND:${toUtcStamp(end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    `LOCATION:${icsEscape(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

/** Trigger a client-side .ics download (works in WhatsApp webviews too). */
export function downloadIcs(filename, event) {
  const blob = new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function googleCalUrl({ title, description, location, start, end }) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toUtcStamp(start)}/${toUtcStamp(end)}`,
    details: description,
    location,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}
