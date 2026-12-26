import { loginMethods } from '@minglevipe/api';
import { redirect } from 'next/navigation';
import { supabaseEnv } from '@/lib/env';
import { nextPath } from '@/lib/next-path';
import { getSession } from '@/lib/session';
import { LoginForm } from './login-form';

export default async function LoginPage({ searchParams }: PageProps<'/giris'>) {
  const params = await searchParams;
  const next = nextPath(params.next);
  if (await getSession()) redirect(next);
  const { url, key } = supabaseEnv();
  const methods = await loginMethods(url, key, process.env.INSTAGRAM_LOGIN === 'true');
  return <LoginForm next={next} methods={methods} failed={params.hata !== undefined} />;
}
