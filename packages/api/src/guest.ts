// Misafir işlemleri. Gizli anahtarlı istemci ister; yalnızca sunucuda kullanılır.
import { eventViewSchema, type ReportReason, type Reply } from '@minglevipe/core';
import { z } from 'zod';
import type { Client } from './index';
import { none, run } from './run';

export const guestGetInvite = (admin: Client, token: string, editToken?: string) =>
  run(admin.rpc('guest_get_invite', { p_token: token, p_edit_token: editToken }), eventViewSchema);

const guestResultSchema = z.object({ eventId: z.string(), editToken: z.string().nullable() });

export type GuestRequest = {
  token: string;
  name: string;
  ipHash: string;
  editToken?: string;
  email?: string;
};

const guestArgs = (request: GuestRequest) => ({
  p_token: request.token,
  p_name: request.name,
  p_ip_hash: request.ipHash,
  p_edit_token: request.editToken,
  p_email: request.email,
});

export const guestRespond = (admin: Client, request: GuestRequest, reply: Reply) =>
  run(admin.rpc('guest_respond', { ...guestArgs(request), p_status: reply }), guestResultSchema);

export const guestVote = (admin: Client, request: GuestRequest, optionIds: string[]) =>
  run(admin.rpc('guest_vote', { ...guestArgs(request), p_options: optionIds }), guestResultSchema);

export const guestReport = (
  admin: Client,
  request: { token: string; ipHash: string; reason: ReportReason; note: string },
) =>
  run(
    admin.rpc('guest_report', {
      p_token: request.token,
      p_ip_hash: request.ipHash,
      p_reason: request.reason,
      p_note: request.note,
    }),
    none,
  );

export const stopEmails = (admin: Client, mailId: string) =>
  run(admin.rpc('stop_emails', { p_mail_id: mailId }), none);
