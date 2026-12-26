import 'server-only';
import {
  getProfile,
  suggestedName,
  type Client,
  type Database,
  type Profile,
} from '@minglevipe/api';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { supabaseEnv } from './env';

type Session = {
  client: Client;
  userId: string;
  profile: Profile | null;
  /** Google gibi hesaplardan gelen ad önerisi */
  suggestedName: string;
} | null;

export const getSession = cache(async (): Promise<Session> => {
  const store = await cookies();
  const { url, key } = supabaseEnv();
  const client = createServerClient<Database>(url, key, {
    // Çerezleri proxy.ts yeniler; sunucu bileşenleri çerez yazamaz.
    cookies: { getAll: () => store.getAll(), setAll: () => {} },
  });
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const profile = await getProfile(client, data.user.id);
  if (!profile.ok) throw new Error('Profil okunamadı');
  return {
    client,
    userId: data.user.id,
    profile: profile.data,
    suggestedName: suggestedName(data.user.user_metadata),
  };
});

/** Girişi ve profili tamamlanmış kullanıcıyı döndürür, değilse eksik adıma yönlendirir. */
export async function requireProfile(): Promise<{
  client: Client;
  userId: string;
  profile: Profile;
}> {
  const session = await getSession();
  if (!session) redirect('/giris');
  if (!session.profile) redirect('/profil-olustur');
  return { client: session.client, userId: session.userId, profile: session.profile };
}
