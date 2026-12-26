import { finishSocialLogin, type Database } from '@minglevipe/api';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabaseEnv } from '@/lib/env';
import { nextPath, withNext } from '@/lib/next-path';

/** Google, Apple ve Instagram buraya döner: tek kullanımlık kod oturum çerezine çevrilir. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const next = nextPath(params.get('next'));
  const login = withNext('/giris', next);
  // Kişi sağlayıcının sayfasında vazgeçti; hata göstermeye gerek yok.
  if (params.get('error') === 'access_denied') redirect(login);

  const failed = `${login}${login.includes('?') ? '&' : '?'}hata=1`;
  const code = params.get('code');
  if (!code) redirect(failed);

  const store = await cookies();
  const { url, key } = supabaseEnv();
  const client = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) store.set(name, value, options);
      },
    },
  });
  const result = await finishSocialLogin(client, code);
  // Yeni üye önce profilini oluşturur; dolu profilde o sayfa doğrudan next'e gider.
  redirect(result.ok ? withNext('/profil-olustur', next) : failed);
}
