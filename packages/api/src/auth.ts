import type { Result } from '@minglevipe/core';
import { z } from 'zod';
import type { Client } from './index';

export type SocialProvider = 'google' | 'apple' | 'instagram';
export type LoginMethods = { social: SocialProvider[]; phone: boolean };

// Instagram, Supabase'in hazır sağlayıcılarından değildir; özel OAuth sağlayıcısı olarak eklenir.
const PROVIDER = {
  google: 'google',
  apple: 'apple',
  instagram: 'custom:instagram',
} as const satisfies Record<SocialProvider, string>;

const settingsSchema = z.object({
  external: z.object({ google: z.boolean(), apple: z.boolean(), phone: z.boolean() }),
});

/**
 * Sunucuda açık olan giriş yolları. Ayar okunamazsa yalnızca e-posta kodu kalır.
 * Özel sağlayıcılar bu ayarda yazmaz; Instagram'ı uygulama kendi ayarıyla açar.
 */
export async function loginMethods(
  url: string,
  key: string,
  instagram: boolean,
): Promise<LoginMethods> {
  try {
    const response = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(4000),
    });
    const { external } = settingsSchema.parse(await response.json());
    const open = { google: external.google, apple: external.apple, instagram };
    return {
      social: (['google', 'apple', 'instagram'] as const).filter((name) => open[name]),
      phone: external.phone,
    };
  } catch {
    return { social: [], phone: false };
  }
}

/** Sağlayıcının giriş sayfasının adresi. Dönüşte gelen kod finishSocialLogin ile oturuma çevrilir. */
export async function socialLoginUrl(
  client: Client,
  provider: SocialProvider,
  redirectTo: string,
): Promise<Result<string>> {
  const { data, error } = await client.auth.signInWithOAuth({
    provider: PROVIDER[provider],
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      // Ortak bilgisayarda önceki kişinin hesabıyla sessizce girilmesin.
      queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined,
    },
  });
  return error || !data.url
    ? { ok: false, error: 'error.socialLogin' }
    : { ok: true, data: data.url };
}

export async function finishSocialLogin(client: Client, code: string): Promise<Result<null>> {
  const { error } = await client.auth.exchangeCodeForSession(code);
  return error ? { ok: false, error: 'error.socialLogin' } : { ok: true, data: null };
}

type Contact = { email: string } | { phone: string };

/** Kodu e-postaya ya da SMS olarak yollar. */
export async function requestCode(client: Client, contact: Contact): Promise<Result<null>> {
  const { error } = await client.auth.signInWithOtp(contact);
  if (!error) return { ok: true, data: null };
  if (error.status === 429) return { ok: false, error: 'error.rateLimit' };
  return { ok: false, error: 'phone' in contact ? 'error.smsSend' : 'error.generic' };
}

export async function verifyCode(
  client: Client,
  contact: Contact,
  token: string,
): Promise<Result<null>> {
  const { error } = await client.auth.verifyOtp(
    'phone' in contact ? { ...contact, token, type: 'sms' } : { ...contact, token, type: 'email' },
  );
  if (!error) return { ok: true, data: null };
  if (error.status === 429) return { ok: false, error: 'error.rateLimit' };
  return { ok: false, error: error.code === 'otp_expired' ? 'error.codeInvalid' : 'error.generic' };
}

/** Google gibi hesapların verdiği ad; profil formunda öneri olarak yazılır. */
export function suggestedName(metadata: Record<string, unknown> | undefined): string {
  const name = metadata?.full_name ?? metadata?.name;
  return typeof name === 'string' ? name.trim().slice(0, 50) : '';
}
