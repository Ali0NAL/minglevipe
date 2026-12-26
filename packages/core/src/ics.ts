import type { EventView } from './event';

const escape = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

/** Satırları 75 bayttan kısa parçalara böler (RFC 5545). Türkçe harfler 2 bayttır. */
function fold(line: string): string {
  let out = '';
  let bytes = 0;
  for (const char of line) {
    const code = char.codePointAt(0) ?? 0;
    const size = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
    if (bytes + size > 73) {
      out += '\r\n ';
      bytes = 1;
    }
    out += char;
    bytes += size;
  }
  return out;
}

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d+/g, '');

/** Bitiş saati tutulmadığı için takvimde 2 saat gösterilir. */
export function buildIcs(event: EventView & { startsAt: string }, now = new Date()): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Minglevipe//TR',
    'BEGIN:VEVENT',
    `UID:${event.id}@minglevipe`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(new Date(event.startsAt))}`,
    'DURATION:PT2H',
    `SUMMARY:${escape(event.title)}`,
    `LOCATION:${escape(event.address ? `${event.address}, ${event.area}` : event.area)}`,
    ...(event.description ? [`DESCRIPTION:${escape(event.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}
