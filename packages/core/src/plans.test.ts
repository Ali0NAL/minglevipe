import { expect, it } from 'vitest';
import type { EventView } from './event';
import { arrangePlans, edgeText, freePlaces, myState, needsVote, whenWhere } from './plans';
import { formatDay, formatWeekdayTime } from './time';

const base: EventView = {
  id: 'a',
  title: 'Halı saha maçı',
  description: '',
  startsAt: '2027-01-09T17:00:00Z',
  timeZone: 'Europe/Istanbul',
  area: 'Kadıköy',
  capacity: 14,
  status: 'scheduled',
  visibility: 'link',
  addressApproval: false,
  hostName: 'Mert',
  isHost: false,
  counts: { going: 11, maybe: 2, waitlisted: 0 },
  myStatus: 'going',
  myQueuePosition: null,
  guestName: null,
  guestEmail: null,
  canChat: true,
  hasAddress: true,
  address: null,
  poll: null,
  votedForDate: false,
  participants: [],
};
const option = { id: 'o', startsAt: '2027-01-15T17:00:00Z', votes: 4, mine: false };
const polling: EventView = {
  ...base,
  id: 'p',
  status: 'polling',
  startsAt: null,
  myStatus: null,
  poll: { closesAt: '2027-01-10T17:00:00Z', closedAt: null, voters: 7, options: [option] },
};

it('planları ayırır: sıradaki, oy bekleyen, ötekiler', () => {
  const later = { ...base, id: 'b', startsAt: '2027-01-23T17:00:00Z' };
  const queued: EventView = {
    ...base,
    id: 'q',
    myStatus: 'waitlisted',
    startsAt: '2027-01-02T17:00:00Z',
  };
  const plans = arrangePlans([polling, later, queued, base]);
  expect(plans.next?.id).toBe('a');
  expect(plans.votes.map((e) => e.id)).toEqual(['p']);
  expect(plans.rest.map((e) => e.id)).toEqual(['b', 'q']);
});

it('oy verilen ya da kapanan oylama oy beklemez', () => {
  const poll = polling.poll!;
  expect(needsVote(polling)).toBe(true);
  expect(needsVote({ ...polling, poll: { ...poll, options: [{ ...option, mine: true }] } })).toBe(
    false,
  );
  expect(needsVote({ ...polling, poll: { ...poll, closedAt: poll.closesAt } })).toBe(false);
});

it('durumu yazıyla anlatır', () => {
  expect(myState(base)).toEqual({ label: 'Geliyorsun', detail: '11/14 kişi geliyor' });
  expect(myState({ ...base, myStatus: 'waitlisted', myQueuePosition: 2 }).detail).toBe('sıran 2');
  expect(myState({ ...base, myStatus: null })).toEqual({ label: 'Cevap', detail: 'bekliyor' });
  expect(myState({ ...base, status: 'cancelled' }).label).toBe('İptal edildi');
  expect(myState(polling).label).toBe('Oyun bekleniyor');
});

it('gün ve yer sayısını yazar', () => {
  expect(whenWhere(base)).toBe('9 Ocak Cumartesi 20:00, Kadıköy');
  expect(whenWhere(polling)).toBe('Gün oylanıyor, Kadıköy');
  expect(formatDay(option.startsAt, 'Europe/Istanbul')).toBe('15 Ocak');
  expect(formatWeekdayTime(option.startsAt, 'Europe/Istanbul')).toBe('Cuma 20:00');
  expect(freePlaces(base)).toBe(3);
  expect(freePlaces({ ...base, capacity: null })).toBeNull();
});

it('kenarda kalan yeri söyler', () => {
  expect(edgeText(base)).toEqual({
    title: '3 yer kaldı',
    detail: '14 kişilik. 11 kişi geliyor, 2 kişi belki dedi.',
  });
  expect(edgeText({ ...base, capacity: 11 }).title).toBe('Yer kalmadı');
  expect(edgeText({ ...base, capacity: null })).toEqual({
    title: '11 kişi geliyor',
    detail: '2 kişi belki dedi',
  });
  expect(edgeText(polling).title).toBe('7 kişi oy verdi');
});
