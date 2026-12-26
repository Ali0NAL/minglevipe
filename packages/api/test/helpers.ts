import { createClient } from '@supabase/supabase-js';
import { expect } from 'vitest';
import {
  createProfile,
  requestEmailCode,
  verifyEmailCode,
  type Client,
  type Database,
} from '../src/index';

declare const process: { env: Record<string, string | undefined> };

// Yalnızca yerel Supabase'e karşı çalışır; bkz. README.
const URL_ = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321';
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
const MAIL = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324';

export function newClient(): Client {
  if (!KEY) throw new Error('SUPABASE_PUBLISHABLE_KEY gerekli (pnpm supabase status)');
  return createClient<Database>(URL_, KEY, { auth: { persistSession: false } });
}

async function mailIds(email: string): Promise<string[]> {
  const res = await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`);
  const body = (await res.json()) as { messages: { ID: string }[] };
  return body.messages.map((m) => m.ID);
}

export async function signIn(client: Client, email: string): Promise<string> {
  const before = new Set(await mailIds(email));
  expect(await requestEmailCode(client, email)).toEqual({ ok: true, data: null });
  let id: string | undefined;
  for (let i = 0; i < 40 && !id; i++) {
    id = (await mailIds(email)).find((m) => !before.has(m));
    if (!id) await new Promise((r) => setTimeout(r, 200));
  }
  if (!id) throw new Error('Kod e-postası gelmedi');
  const mail = (await (await fetch(`${MAIL}/api/v1/message/${id}`)).json()) as { Text: string };
  const code = /\b\d{6}\b/.exec(mail.Text)?.[0] ?? '';
  expect(await verifyEmailCode(client, email, code)).toEqual({ ok: true, data: null });
  const { data } = await client.auth.getUser();
  return data.user?.id ?? '';
}

/** Misafir işlevleri için gizli anahtarlı istemci. */
export function adminClient(): Client {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('SUPABASE_SECRET_KEY gerekli (pnpm supabase status)');
  return createClient<Database>(URL_, key, { auth: { persistSession: false } });
}

export const unique = () => Math.random().toString(36).slice(2, 12);

/** Giriş yapmış ve profili tamamlanmış yeni üye. */
export async function newMember(displayName: string) {
  const client = newClient();
  const username = `t_${unique()}`;
  const id = await signIn(client, `${username}@test.local`);
  const profile = await createProfile(client, id, { displayName, username, isAdult: true });
  expect(profile.ok).toBe(true);
  return { client, id, username };
}

/** Sonucu açar; hata varsa testi hatanın adıyla düşürür. */
export function must<T>(result: { ok: true; data: T } | { ok: false; error: string }): T {
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
