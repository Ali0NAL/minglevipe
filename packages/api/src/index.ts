import { type ProfileInput, type Result } from '@minglevipe/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

export * from './events';
export * from './friends';
export * from './social';
export type { Database };
export type Client = SupabaseClient<Database>;
export type Profile = Pick<
  Database['public']['Tables']['profiles']['Row'],
  'id' | 'username' | 'display_name' | 'email_updates'
>;

const PROFILE_COLUMNS = 'id, username, display_name, email_updates';

export async function requestEmailCode(client: Client, email: string): Promise<Result<null>> {
  const { error } = await client.auth.signInWithOtp({ email });
  if (!error) return { ok: true, data: null };
  return { ok: false, error: error.status === 429 ? 'error.rateLimit' : 'error.generic' };
}

export async function verifyEmailCode(
  client: Client,
  email: string,
  token: string,
): Promise<Result<null>> {
  const { error } = await client.auth.verifyOtp({ email, token, type: 'email' });
  if (!error) return { ok: true, data: null };
  if (error.status === 429) return { ok: false, error: 'error.rateLimit' };
  return { ok: false, error: error.code === 'otp_expired' ? 'error.codeInvalid' : 'error.generic' };
}

/** Kullanıcı kayıt adımını bitirmediyse data null olur. */
export async function getProfile(client: Client, userId: string): Promise<Result<Profile | null>> {
  const { data, error } = await client
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  return error ? { ok: false, error: 'error.generic' } : { ok: true, data };
}

export async function setEmailUpdates(
  client: Client,
  userId: string,
  enabled: boolean,
): Promise<Result<null>> {
  const { error } = await client
    .from('profiles')
    .update({ email_updates: enabled })
    .eq('id', userId);
  return error ? { ok: false, error: 'error.generic' } : { ok: true, data: null };
}

export async function createProfile(
  client: Client,
  userId: string,
  input: ProfileInput,
): Promise<Result<Profile>> {
  const { data, error } = await client
    .from('profiles')
    .insert({
      id: userId,
      username: input.username,
      display_name: input.displayName,
      is_adult: input.isAdult,
    })
    .select(PROFILE_COLUMNS)
    .single();
  if (!error) return { ok: true, data };
  const taken = error.code === '23505' && error.message.includes('profiles_username_key');
  if (error.message === 'content_blocked') return { ok: false, error: 'error.contentBlocked' };
  return { ok: false, error: taken ? 'error.usernameTaken' : 'error.generic' };
}
