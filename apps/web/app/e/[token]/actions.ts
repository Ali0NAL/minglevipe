'use server';

import { claimGuest } from '@minglevipe/api';
import { guestReport, guestRespond, guestVote } from '@minglevipe/api/guest';
import {
  emailSchema,
  guestNameSchema,
  MAX_OPTIONS,
  replySchema,
  reportReasonSchema,
  validate,
  type Result,
} from '@minglevipe/core';
import {
  adminClient,
  deleteGuestCookie,
  getGuestInvite,
  ipHash,
  writeGuestCookie,
} from '@/lib/guest';
import { loadInvite } from '@/lib/invite';
import { getSession } from '@/lib/session';
import { z } from 'zod';

/** Yeni ya da önceden cevap vermiş misafirin ortak istek bilgisi. */
async function guestRequest(token: string, name: string, email: string) {
  const parsed = validate(guestNameSchema, name);
  if (!parsed.ok) return parsed;
  // Boş e-posta "haber istemiyorum" demektir ve eskisini siler.
  const address = email.trim() ? validate(emailSchema, email) : { ok: true as const, data: '' };
  if (!address.ok) return address;
  const invite = await getGuestInvite(token);
  if (!invite.ok) return invite;
  return {
    ok: true as const,
    data: {
      token,
      name: parsed.data,
      email: address.data,
      ipHash: await ipHash(),
      editToken: invite.data.editToken,
    },
  };
}

export async function replyAsGuest(
  token: string,
  name: string,
  email: string,
  reply: string,
): Promise<Result<null>> {
  const status = validate(replySchema, reply);
  if (!status.ok) return { ok: false, error: 'error.generic' };
  const request = await guestRequest(token, name, email);
  if (!request.ok) return request;
  const result = await guestRespond(adminClient(), request.data, status.data);
  if (!result.ok) return result;
  if (result.data.editToken) await writeGuestCookie(result.data.eventId, result.data.editToken);
  return { ok: true, data: null };
}

export async function voteAsGuest(
  token: string,
  name: string,
  email: string,
  optionIds: string[],
): Promise<Result<null>> {
  const options = z.array(z.uuid()).max(MAX_OPTIONS).safeParse(optionIds);
  if (!options.success) return { ok: false, error: 'error.generic' };
  const request = await guestRequest(token, name, email);
  if (!request.ok) return request;
  const result = await guestVote(adminClient(), request.data, options.data);
  if (!result.ok) return result;
  if (result.data.editToken) await writeGuestCookie(result.data.eventId, result.data.editToken);
  return { ok: true, data: null };
}

export async function reportAsGuest(
  token: string,
  reason: string,
  note: string,
): Promise<Result<null>> {
  const parsed = reportReasonSchema.safeParse(reason);
  if (!parsed.success) return { ok: false, error: 'error.generic' };
  return guestReport(adminClient(), {
    token,
    reason: parsed.data,
    note: note.slice(0, 500),
    ipHash: await ipHash(),
  });
}

/** Misafirken verilen cevabı, giriş yapan üyenin hesabına taşır. */
export async function claimGuestReply(token: string): Promise<void> {
  const session = await getSession();
  const invite = await loadInvite(token);
  if (!session?.profile || !invite.ok || !invite.data.editToken) return;
  const claimed = await claimGuest(session.client, invite.data.editToken);
  if (claimed.ok) await deleteGuestCookie(invite.data.event.id);
}
