/* ============================================================================
 * CALENDAR INTEGRATION — Apple (.ics download) · Google · Outlook
 * Zero-dependency, works out of the box.
 * ==========================================================================*/

import { EVENT_CONFIG } from "./event-config";

const pad = (n: number) => String(n).padStart(2, "0");

/** 2027-01-14T04:00:00Z  →  20270114T040000Z  (ICS UTC format) */
function toIcsUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

/** Escape ICS TEXT values per RFC 5545 (backslash, semicolon, comma, newline). */
function icsEscape(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Fold long ICS lines at 75 octets (RFC 5545 §3.1). */
function icsFold(line: string): string {
  if (line.length <= 74) return line;
  const chunks: string[] = [];
  let rest = line;
  chunks.push(rest.slice(0, 74));
  rest = rest.slice(74);
  while (rest.length > 0) {
    chunks.push(" " + rest.slice(0, 73));
    rest = rest.slice(73);
  }
  return chunks.join("\r\n");
}

export const eventStart = (): Date => new Date(EVENT_CONFIG.schedule.startISO);
export const eventEnd = (): Date => new Date(EVENT_CONFIG.schedule.endISO);

const SUMMARY = `${EVENT_CONFIG.milestone.label} of ${EVENT_CONFIG.honoree.name}`;
const DESCRIPTION = `${EVENT_CONFIG.greeting}. ${EVENT_CONFIG.message}`;
const LOCATION = EVENT_CONFIG.venue.fullAddress;

/** Apple Calendar / generic .ics file — downloaded as a Blob. */
export function buildIcs(): string {
  const dtstamp = toIcsUtc(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LE60 Diamond Jubilee//E-Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Manila",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0800",
    "TZOFFSETTO:+0800",
    "TZNAME:PHT",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:le60-${toIcsUtc(eventStart())}@invitation.librado-elnas`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${toIcsUtc(eventStart())}`,
    `DTEND:${toIcsUtc(eventEnd())}`,
    `SUMMARY:${icsEscape(SUMMARY)}`,
    `DESCRIPTION:${icsEscape(DESCRIPTION)}`,
    `LOCATION:${icsEscape(LOCATION)}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "BEGIN:VALARM",
    "TRIGGER:-PT60M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder — the Diamond Jubilee celebration starts in one hour.",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(icsFold).join("\r\n") + "\r\n";
}

/** Trigger a .ics download (Apple Calendar / Outlook desktop). */
export function downloadIcs(): void {
  const blob = new Blob([buildIcs()], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Engr-Librado-Elnas-60th-Birthday.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Google Calendar deep link. */
export function googleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: SUMMARY,
    dates: `${toIcsUtc(eventStart())}/${toIcsUtc(eventEnd())}`,
    details: DESCRIPTION,
    location: LOCATION,
    ctz: "Asia/Manila",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Outlook web compose deep link. */
export function outlookCalendarUrl(): string {
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: SUMMARY,
    startdt: EVENT_CONFIG.schedule.startISO,
    enddt: EVENT_CONFIG.schedule.endISO,
    location: LOCATION,
    body: DESCRIPTION,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}
