import { describe, expect, it } from 'vitest';
import {
  buildIcs,
  draftFromEvent,
  emptyDraft,
  fromWallTime,
  parseEventDraft,
  parseEventEdit,
  toWallTime,
  type EventView,
} from './index';

const event: EventView = {
  id: 'abc',
  title: 'Kahvaltı; Moda, sahil',
  description: 'Satır 1\nSatır 2 ' + 'ğ'.repeat(100),
  startsAt: '2027-03-14T17:00:00.000Z',
  timeZone: 'Europe/Istanbul',
  area: 'Moda',
  capacity: 8,
  status: 'scheduled',
  addressApproval: true,
  visibility: 'link',
  poll: null,
  votedForDate: false,
  guestEmail: null,
  canChat: false,
  hostName: 'Elif',
  isHost: true,
  counts: { going: 1, maybe: 0, waitlisted: 0 },
  myStatus: 'going',
  myQueuePosition: null,
  guestName: null,
  hasAddress: true,
  address: 'Gizli Sokak 5',
  participants: [],
};
const draft = {
  ...emptyDraft('Europe/Istanbul'),
  title: ' Maç ',
  area: 'Kadıköy',
  startsAt: '2027-03-14T20:00',
};

describe('saat dilimi', () => {
  it('gidiş dönüş aynı anı verir', () => {
    expect(toWallTime('2027-03-14T17:00:00Z', 'Europe/Istanbul')).toBe('2027-03-14T20:00');
    expect(fromWallTime('2027-03-14T20:00', 'Europe/Istanbul')).toBe('2027-03-14T17:00:00.000Z');
    expect(toWallTime('2027-03-13T21:00:00Z', 'Europe/Istanbul')).toBe('2027-03-14T00:00');
  });
  it('yaz saati geçişinin iki yanında doğru çalışır', () => {
    // Berlin 28 Mart 2027 02:00'de yaz saatine geçer.
    expect(fromWallTime('2027-03-28T01:30', 'Europe/Berlin')).toBe('2027-03-28T00:30:00.000Z');
    expect(fromWallTime('2027-03-28T03:30', 'Europe/Berlin')).toBe('2027-03-28T01:30:00.000Z');
  });
  it('geçersiz girdide null döner', () => {
    expect(fromWallTime('', 'Europe/Istanbul')).toBeNull();
    expect(fromWallTime('2027-13-40T20:00', 'Europe/Istanbul')).toBeNull();
    expect(fromWallTime('2027-03-14T20:00', 'Yok/Boyle')).toBeNull();
  });
});

describe('etkinlik formu', () => {
  it('değerleri temizler', () => {
    expect(parseEventDraft(draft)).toMatchObject({
      ok: true,
      data: { title: 'Maç', time: { startsAt: '2027-03-14T17:00:00.000Z' }, capacity: null },
    });
  });
  it.each([
    [{ title: 'ab' }, 'error.title'],
    [{ startsAt: '' }, 'error.startsAt'],
    [{ area: ' ' }, 'error.area'],
    [{ capacity: '1' }, 'error.capacity'],
    [{ capacity: '3,5' }, 'error.capacity'],
    [{ capacity: '1001' }, 'error.capacity'],
  ])('hatayı bulur: %o', (change, error) => {
    expect(parseEventDraft({ ...draft, ...change })).toEqual({ ok: false, error });
  });
  it('kayıtlı etkinlik değişmeden geri kaydedilebilir', () => {
    expect(parseEventEdit(event, draftFromEvent(event))).toMatchObject({
      ok: true,
      data: { startsAt: event.startsAt, capacity: 8, address: 'Gizli Sokak 5' },
    });
  });
});

describe('oylama formu', () => {
  const poll = {
    ...draft,
    mode: 'poll' as const,
    options: ['2027-03-16T20:00', '', '2027-03-15T20:00'],
    closesAt: '2027-03-14T12:00',
  };
  it('boş seçeneği atar, günleri sıralar', () => {
    expect(parseEventDraft(poll)).toMatchObject({
      ok: true,
      data: {
        time: {
          options: ['2027-03-15T17:00:00.000Z', '2027-03-16T17:00:00.000Z'],
          closesAt: '2027-03-14T09:00:00.000Z',
        },
      },
    });
  });
  it.each([
    [{ options: ['2027-03-15T20:00', ''] }, 'error.pollOptions'],
    [{ options: ['2027-03-15T20:00', '2027-03-15T20:00'] }, 'error.pollOptions'],
    [{ closesAt: '' }, 'error.pollClosesAt'],
    [{ closesAt: '2027-03-15T20:00' }, 'error.pollClosesLate'],
  ])('hatayı bulur: %o', (change, error) => {
    expect(parseEventDraft({ ...poll, ...change })).toEqual({ ok: false, error });
  });
  it('oylama sürerken gün istenmeden düzenlenir', () => {
    const polling: EventView = { ...event, status: 'polling', startsAt: null };
    expect(parseEventEdit(polling, draftFromEvent(polling))).toMatchObject({
      ok: true,
      data: { startsAt: null },
    });
  });
});

it('takvim dosyası kurallara uyar', () => {
  const ics = buildIcs({ ...event, startsAt: '2027-03-14T17:00:00.000Z' });
  expect(ics).toContain('SUMMARY:Kahvaltı\\; Moda\\, sahil');
  expect(ics).toContain('DTSTART:20270314T170000Z');
  for (const line of ics.split('\r\n')) {
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  }
  expect(ics.replace(/\r\n /g, '')).toContain('Satır 1\\nSatır 2');
});
