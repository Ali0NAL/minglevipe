import 'server-only';
import type { Client, Database } from '@minglevipe/api';
import { guestGetInvite } from '@minglevipe/api/guest';
import type { EventView, Result } from '@minglevipe/core';
import { createClient } from '@supabase/supabase-js';
import { createHmac } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { supabaseEnv } from './env';

function secretKey(): string {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('SUPABASE_SECRET_KEY eksik: apps/web/.env.example dosyasına bak');
  return key;
}

/** Erişim kurallarını aşan istemci; yalnızca misafir işlevleri için kullanılır. */
export function adminClient(): Client {
  return createClient<Database>(supabaseEnv().url, secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const cookieName = (eventId: string) => `mv_guest_${eventId}`;

export async function readGuestCookie(eventId: string): Promise<string | undefined> {
  return (await cookies()).get(cookieName(eventId))?.value;
}

export async function writeGuestCookie(eventId: string, editToken: string): Promise<void> {
  (await cookies()).set(cookieName(eventId), editToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 180,
    path: '/',
  });
}

export async function deleteGuestCookie(eventId: string): Promise<void> {
  (await cookies()).delete(cookieName(eventId));
}

/** Daveti misafir gözüyle okur; tarayıcıda cevap anahtarı varsa cevabını da getirir. */
export const getGuestInvite = cache(
  async (token: string): Promise<Result<{ event: EventView; editToken?: string }>> => {
    const invite = await guestGetInvite(adminClient(), token);
    if (!invite.ok) return invite;
    const editToken = await readGuestCookie(invite.data.id);
    if (!editToken) return { ok: true, data: { event: invite.data } };
    const mine = await guestGetInvite(adminClient(), token, editToken);
    if (!mine.ok) return mine;
    // Anahtar geçersizse (cevap hesaba taşındıysa) yeni misafir gibi davran.
    return {
      ok: true,
      data: { event: mine.data, editToken: mine.data.guestName ? editToken : undefined },
    };
  },
);

/** İstek sınırı için IP'nin özeti; IP'nin kendisi saklanmaz. */
export async function ipHash(): Promise<string> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  return createHmac('sha256', secretKey()).update(ip).digest('hex').slice(0, 32);
}
