import {
  messageSchema,
  notificationSchema,
  personSchema,
  type ReportReason,
  type ReportTarget,
} from '@minglevipe/core';
import { z } from 'zod';
import type { Client } from './index';
import { none, run } from './run';

/** Son 50 mesaj, eskiden yeniye. `before` verilirse ondan öncekiler. */
export const listMessages = (client: Client, eventId: string, before?: string) =>
  run(client.rpc('list_messages', { p_event: eventId, p_before: before }), z.array(messageSchema));

export const sendMessage = (client: Client, eventId: string, body: string) =>
  run(client.rpc('send_message', { p_event: eventId, p_body: body }), messageSchema);

export const deleteMessage = (client: Client, messageId: string) =>
  run(client.rpc('delete_message', { p_message: messageId }), none);

/** Sohbet değişince haber verir; dönen işlev dinlemeyi bitirir. */
export function watchMessages(client: Client, eventId: string, onChange: () => void): () => void {
  const channel = client
    .channel(`event:${eventId}`, { config: { private: true } })
    .on('broadcast', { event: 'changed' }, onChange)
    .subscribe((status) => {
      // Bağlantı kopup geri gelince arada kaçan mesajlar okunur.
      if (status === 'SUBSCRIBED') onChange();
    });
  return () => void client.removeChannel(channel);
}

export const myNotifications = (client: Client) =>
  run(client.rpc('my_notifications'), z.array(notificationSchema));

export const unreadCount = (client: Client) => run(client.rpc('unread_count'), z.number());

export const markNotificationsRead = (client: Client) =>
  run(client.rpc('mark_notifications_read'), none);

export const registerDevice = (client: Client, token: string) =>
  run(client.rpc('register_device', { p_token: token }), none);

export const unregisterDevice = (client: Client, token: string) =>
  run(client.rpc('unregister_device', { p_token: token }), none);

export const report = (
  client: Client,
  target: { type: ReportTarget; id: string },
  reason: ReportReason,
  note: string,
) =>
  run(
    client.rpc('report', {
      p_type: target.type,
      p_target: target.id,
      p_reason: reason,
      p_note: note,
    }),
    none,
  );

/** Arkadaşlığı bitirir, kişiyi düzenlediğin etkinliklerden çıkarır. */
export const blockUser = (client: Client, userId: string) =>
  run(client.rpc('block_user', { p_user: userId }), none);

export const unblockUser = (client: Client, userId: string) =>
  run(client.rpc('unblock_user', { p_user: userId }), none);

export const listBlocks = (client: Client) => run(client.rpc('list_blocks'), z.array(personSchema));

export const removeParticipant = (client: Client, rsvpId: string) =>
  run(client.rpc('remove_participant', { p_rsvp: rsvpId }), none);

export const deleteAccount = (client: Client) => run(client.rpc('delete_account'), none);
