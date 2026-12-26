import type { MessageKey } from '@minglevipe/i18n';
import { z } from 'zod';
import { validate, type Result } from './result';
import { fromWallTime, toWallTime } from './time';

const key = (k: MessageKey) => k;

export const replySchema = z.enum(['going', 'maybe', 'declined']);
export type Reply = z.infer<typeof replySchema>;

export const guestNameSchema = z
  .string()
  .trim()
  .min(1, key('error.displayName'))
  .max(50, key('error.displayName'));

export const pollSchema = z.object({
  closesAt: z.string(),
  closedAt: z.string().nullable(),
  voters: z.number(),
  options: z.array(
    z.object({ id: z.string(), startsAt: z.string(), votes: z.number(), mine: z.boolean() }),
  ),
});
export type Poll = z.infer<typeof pollSchema>;

/** Veritabanındaki private.event_json işlevinin çıktısı. */
export const eventViewSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  startsAt: z.string().nullable(),
  timeZone: z.string(),
  area: z.string(),
  capacity: z.number().nullable(),
  status: z.enum(['polling', 'scheduled', 'cancelled']),
  visibility: z.enum(['link', 'friends']),
  addressApproval: z.boolean(),
  hostName: z.string(),
  isHost: z.boolean(),
  counts: z.object({ going: z.number(), maybe: z.number(), waitlisted: z.number() }),
  myStatus: z.enum(['going', 'maybe', 'declined', 'waitlisted']).nullable(),
  myQueuePosition: z.number().nullable(),
  guestName: z.string().nullable(),
  guestEmail: z.string().nullable(),
  canChat: z.boolean(),
  hasAddress: z.boolean(),
  address: z.string().nullable(),
  /** Yalnızca gün oylanırken dolu */
  poll: pollSchema.nullable(),
  /** Seçilen güne oy verdi ama henüz cevap vermedi */
  votedForDate: z.boolean(),
  participants: z.array(
    z.object({
      id: z.string(),
      /** Misafirde boş */
      userId: z.string().nullable(),
      name: z.string(),
      status: z.enum(['going', 'maybe', 'declined', 'waitlisted']),
      isGuest: z.boolean(),
      isHost: z.boolean(),
      addressApproved: z.boolean().nullable(),
    }),
  ),
});
export type EventView = z.infer<typeof eventViewSchema>;

/** Formun tuttuğu ham değerler; bütün zamanlar timeZone içindeki duvar saatidir. */
export type EventDraft = {
  title: string;
  description: string;
  mode: 'fixed' | 'poll';
  startsAt: string;
  options: string[];
  closesAt: string;
  timeZone: string;
  area: string;
  address: string;
  capacity: string;
  addressApproval: boolean;
  visibility: 'link' | 'friends';
};

export function emptyDraft(timeZone: string): EventDraft {
  return {
    title: '',
    description: '',
    mode: 'fixed',
    startsAt: '',
    options: ['', ''],
    closesAt: '',
    timeZone,
    area: '',
    address: '',
    capacity: '',
    addressApproval: false,
    visibility: 'link',
  };
}

export function draftFromEvent(event: EventView): EventDraft {
  return {
    ...emptyDraft(event.timeZone),
    title: event.title,
    description: event.description,
    startsAt: event.startsAt ? toWallTime(event.startsAt, event.timeZone) : '',
    area: event.area,
    address: event.address ?? '',
    capacity: event.capacity?.toString() ?? '',
    addressApproval: event.addressApproval,
    visibility: event.visibility,
  };
}

// Sınırlar events tablosundaki kısıtlarla aynı olmalı.
const detailsSchema = z.object({
  title: z.string().trim().min(3, key('error.title')).max(60, key('error.title')),
  description: z.string().trim().max(500, key('error.description')),
  timeZone: z.string(),
  area: z.string().trim().min(1, key('error.area')).max(80, key('error.area')),
  address: z.string().trim().max(200, key('error.address')),
  capacity: z
    .string()
    .trim()
    .regex(/^\d*$/, key('error.capacity'))
    .transform((v) => (v === '' ? null : Number(v)))
    .refine((v) => v === null || (v >= 2 && v <= 1000), key('error.capacity')),
  addressApproval: z.boolean(),
  visibility: z.enum(['link', 'friends']),
});
export type EventDetails = z.output<typeof detailsSchema>;

/** Etkinliğin zamanı: ya belli bir an ya da oylanacak seçenekler */
export type EventTime = { startsAt: string } | { options: string[]; closesAt: string };
export type EventInput = EventDetails & { time: EventTime };

function parseTime(draft: EventDraft): Result<EventTime> {
  const iso = (wall: string) => fromWallTime(wall, draft.timeZone);
  if (draft.mode === 'fixed') {
    const startsAt = iso(draft.startsAt);
    return startsAt ? { ok: true, data: { startsAt } } : { ok: false, error: 'error.startsAt' };
  }
  const options = draft.options.filter((o) => o !== '').map(iso);
  const valid = options.filter((o) => o !== null).sort();
  if (valid.length !== options.length || valid.length < 2 || valid.length > MAX_OPTIONS) {
    return { ok: false, error: 'error.pollOptions' };
  }
  if (new Set(valid).size !== valid.length) return { ok: false, error: 'error.pollOptions' };
  const closesAt = iso(draft.closesAt);
  if (!closesAt) return { ok: false, error: 'error.pollClosesAt' };
  if (closesAt >= valid[0]!) return { ok: false, error: 'error.pollClosesLate' };
  return { ok: true, data: { options: valid, closesAt } };
}

export const MAX_OPTIONS = 5;

/** Yeni etkinlik formunu doğrular. */
export function parseEventDraft(draft: EventDraft): Result<EventInput> {
  const details = validate(detailsSchema, draft);
  if (!details.ok) return details;
  const time = parseTime(draft);
  return time.ok ? { ok: true, data: { ...details.data, time: time.data } } : time;
}

/** Düzenleme formunu doğrular. Gün oylanırken startsAt null olur. */
export function parseEventEdit(
  event: EventView,
  draft: EventDraft,
): Result<EventDetails & { startsAt: string | null }> {
  const details = validate(detailsSchema, draft);
  if (!details.ok) return details;
  if (event.status === 'polling') return { ok: true, data: { ...details.data, startsAt: null } };
  const startsAt = fromWallTime(draft.startsAt, draft.timeZone);
  if (!startsAt) return { ok: false, error: 'error.startsAt' };
  return { ok: true, data: { ...details.data, startsAt } };
}

export type ReplyState = 'open' | 'polling' | 'cancelled' | 'started';

export function replyState(event: EventView, now = Date.now()): ReplyState {
  if (event.status === 'cancelled') return 'cancelled';
  if (event.status === 'polling') return 'polling';
  if (event.startsAt && Date.parse(event.startsAt) <= now) return 'started';
  return 'open';
}

export function isFull(event: EventView): boolean {
  return event.capacity !== null && event.counts.going >= event.capacity;
}

/** Arkadaşın etkinliği; henüz cevap ya da oy verilmedi. */
export function isUnanswered(event: EventView): boolean {
  return (
    !event.isHost &&
    !event.myStatus &&
    !event.votedForDate &&
    !event.poll?.options.some((o) => o.mine)
  );
}
