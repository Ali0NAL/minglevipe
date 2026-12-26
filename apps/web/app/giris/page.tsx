import { redirect } from 'next/navigation';
import { nextPath } from '@/lib/next-path';
import { getSession } from '@/lib/session';
import { LoginForm } from './login-form';

export default async function LoginPage({ searchParams }: PageProps<'/giris'>) {
  const next = nextPath((await searchParams).next);
  if (await getSession()) redirect(next);
  return <LoginForm next={next} />;
}
