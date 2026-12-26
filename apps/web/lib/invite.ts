import 'server-only';
import { getInvite } from '@minglevipe/api';
import type { EventView, Result } from '@minglevipe/core';
import { getGuestInvite, readGuestCookie } from './guest';
import { getSession } from './session';

export type Invite = {
  event: EventView;
  viewer: 'member' | 'guest';
  /** Misafirin düzenleme anahtarı ya da üyenin hesabına taşınmamış misafir cevabı */
  editToken?: string;
};

/** Daveti bakan kişiye göre okur: üyeyse hesabıyla, değilse misafir olarak. */
export async function loadInvite(token: string): Promise<Result<Invite>> {
  const session = await getSession();
  if (!session?.profile) {
    const invite = await getGuestInvite(token);
    return invite.ok ? { ok: true, data: { ...invite.data, viewer: 'guest' } } : invite;
  }
  const event = await getInvite(session.client, token);
  if (!event.ok) return event;
  const editToken = await readGuestCookie(event.data.id);
  return { ok: true, data: { event: event.data, viewer: 'member', editToken } };
}
