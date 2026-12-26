import type { Result } from '@minglevipe/core';
import type { MessageKey } from '@minglevipe/i18n';
import { z, type ZodType } from 'zod';

/** Değer döndürmeyen işlevler için */
export const none = z.unknown().transform(() => null);

// Veritabanı işlevlerinin fırlattığı hatalar (supabase/migrations).
const ERRORS: Record<string, MessageKey> = {
  rate_limited: 'error.rateLimit',
  profile_required: 'error.profileRequired',
  link_invalid: 'error.linkInvalid',
  event_not_found: 'error.eventNotFound',
  event_cancelled: 'event.cancelled',
  event_started: 'event.started',
  event_polling: 'error.eventPolling',
  poll_closed: 'error.pollClosed',
  poll_closes_late: 'error.pollClosesLate',
  friends_only: 'error.friendsOnly',
  user_not_found: 'error.userNotFound',
  friend_self: 'error.friendSelf',
  content_blocked: 'error.contentBlocked',
  chat_not_allowed: 'error.chatNotAllowed',
  account_suspended: 'error.suspended',
  time_in_past: 'error.timeInPast',
  capacity_below_going: 'error.capacityBelowGoing',
};

type Response = PromiseLike<{ data: unknown; error: { message: string } | null }>;

/** Veritabanı işlevini çalıştırır, cevabı şemayla doğrular. */
export async function run<T>(query: Response, schema: ZodType<T>): Promise<Result<T>> {
  const { data, error } = await query;
  if (error) return { ok: false, error: ERRORS[error.message] ?? 'error.generic' };
  const parsed = schema.safeParse(data);
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, error: 'error.generic' };
}
