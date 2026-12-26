import {
  finishSocialLogin,
  loginMethods,
  socialLoginUrl,
  type LoginMethods,
  type SocialProvider,
} from '@minglevipe/api';
import type { Result } from '@minglevipe/core';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase, supabaseKey, supabaseUrl } from './supabase';

export const openLoginMethods = (): Promise<LoginMethods> =>
  loginMethods(supabaseUrl, supabaseKey, process.env.EXPO_PUBLIC_INSTAGRAM_LOGIN === 'true');

/** Sağlayıcının sayfasını açar. Kişi vazgeçerse hata sayılmaz. */
export async function socialLogin(provider: SocialProvider): Promise<Result<null>> {
  const back = Linking.createURL('giris');
  const page = await socialLoginUrl(supabase, provider, back);
  if (!page.ok) return page;

  if (Platform.OS === 'web') {
    // Aynı sekmede gidilir; dönüşteki kodu Supabase istemcisi adresten kendisi okur.
    window.location.assign(page.data);
    return { ok: true, data: null };
  }
  const result = await WebBrowser.openAuthSessionAsync(page.data, back);
  if (result.type !== 'success') return { ok: true, data: null };
  const params = Linking.parse(result.url).queryParams;
  if (params?.error === 'access_denied') return { ok: true, data: null };
  if (typeof params?.code !== 'string') return { ok: false, error: 'error.socialLogin' };
  return finishSocialLogin(supabase, params.code);
}
