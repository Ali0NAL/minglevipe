import { redirect } from 'next/navigation';
import { t } from '@minglevipe/i18n';
import { Poster } from '@/components/poster';
import { nextPath, withNext } from '@/lib/next-path';
import { getSession } from '@/lib/session';
import { ProfileForm } from './profile-form';

export default async function CreateProfilePage({ searchParams }: PageProps<'/profil-olustur'>) {
  const next = nextPath((await searchParams).next);
  const session = await getSession();
  if (!session) redirect(withNext('/giris', next));
  if (session.profile) redirect(next);
  return (
    <Poster title={t('onboarding.title')}>
      <ProfileForm userId={session.userId} next={next} name={session.suggestedName} />
    </Poster>
  );
}
