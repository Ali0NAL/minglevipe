/** Anı, verilen saat dilimindeki duvar saatine çevirir: "2027-03-14T20:00" */
export function toWallTime(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

/** Duvar saatini ana çevirir. Biçim ya da saat dilimi geçersizse null döner. */
export function fromWallTime(wall: string, timeZone: string): string | null {
  const wanted = Date.parse(`${wall}:00Z`);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(wall) || Number.isNaN(wanted)) return null;
  try {
    let time = wanted;
    // İkinci tur, yaz saati geçişine yakın saatlerde farkı düzeltir.
    for (let i = 0; i < 2; i++) {
      const shown = Date.parse(`${toWallTime(new Date(time).toISOString(), timeZone)}:00Z`);
      time += wanted - shown;
    }
    return new Date(time).toISOString();
  } catch {
    return null;
  }
}

export function formatEventTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

/** "15 Ocak" */
export const formatDay = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat('tr-TR', { timeZone, day: 'numeric', month: 'long' }).format(
    new Date(iso),
  );

/** "Cuma 20:00" */
export function formatWeekdayTime(iso: string, timeZone: string): string {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('tr-TR', { timeZone, ...options }).format(new Date(iso));
  return `${part({ weekday: 'long' })} ${part({ hour: '2-digit', minute: '2-digit' })}`;
}

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
