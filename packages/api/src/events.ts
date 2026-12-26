import { eventViewSchema, type EventDetails, type EventInput, type Reply } from '@minglevipe/core';
import { z } from 'zod';
import type { Client } from './index';
import { none, run } from './run';

// Üretilen tipler null kabul etmez; veritabanı "yok" anlamında null bekler.
const nullable = <T>(value: T | null) => value as T;

const detailArgs = (input: EventDetails) => ({
  p_title: input.title,
  p_description: input.description,
  p_time_zone: input.timeZone,
  p_area: input.area,
  p_address: input.address,
  p_capacity: nullable(input.capacity),
  p_address_approval: input.addressApproval,
  p_visibility: input.visibility,
});

export const createEvent = (client: Client, input: EventInput) =>
  run(
    client.rpc('create_event', {
      ...detailArgs(input),
      ...('startsAt' in input.time
        ? { p_starts_at: input.time.startsAt }
        : {
            p_starts_at: nullable<string>(null),
            p_options: input.time.options,
            p_closes_at: input.time.closesAt,
          }),
    }),
    z.string(),
  );

/** Gün oylanırken startsAt null verilir. */
export const updateEvent = (
  client: Client,
  eventId: string,
  input: EventDetails & { startsAt: string | null },
) =>
  run(
    client.rpc('update_event', {
      p_event: eventId,
      ...detailArgs(input),
      p_starts_at: nullable(input.startsAt),
    }),
    none,
  );

export const cancelEvent = (client: Client, eventId: string) =>
  run(client.rpc('cancel_event', { p_event: eventId }), none);

export const getEvent = (client: Client, eventId: string) =>
  run(client.rpc('get_event', { p_event: eventId }), eventViewSchema);

export const getMyEvents = (client: Client) =>
  run(client.rpc('my_events'), z.array(eventViewSchema));

/** Yeni davet anahtarı üretir. revokeOld, önceki bütün linkleri kapatır. */
export const createEventLink = (client: Client, eventId: string, revokeOld: boolean) =>
  run(client.rpc('create_event_link', { p_event: eventId, p_revoke_old: revokeOld }), z.string());

export const getInvite = (client: Client, token: string) =>
  run(client.rpc('get_invite', { p_token: token }), eventViewSchema);

/** Etkinlik ya kimliğiyle ya da davet anahtarıyla belirtilir. */
export type EventRef = { eventId: string } | { token: string };

const eventRefArgs = (ref: EventRef) =>
  'token' in ref ? { p_token: ref.token } : { p_event: ref.eventId };

export const respond = (client: Client, ref: EventRef, reply: Reply) =>
  run(client.rpc('respond', { p_status: reply, ...eventRefArgs(ref) }), eventViewSchema);

/** Kişinin önceki oylarının yerine geçer. */
export const vote = (client: Client, ref: EventRef, optionIds: string[]) =>
  run(client.rpc('vote', { p_options: optionIds, ...eventRefArgs(ref) }), eventViewSchema);

export const finalizePoll = (client: Client, eventId: string, optionId: string) =>
  run(client.rpc('finalize_poll', { p_event: eventId, p_option: optionId }), none);

export const setAddressApproval = (client: Client, participantId: string, approved: boolean) =>
  run(client.rpc('set_address_approval', { p_rsvp: participantId, p_approved: approved }), none);

export const claimGuest = (client: Client, editToken: string) =>
  run(client.rpc('claim_guest', { p_edit_token: editToken }), z.boolean());
