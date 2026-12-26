import { t } from '@minglevipe/i18n';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Poster } from '@/components/poster';
import { withNext } from '@/lib/next-path';
import { getSession } from '@/lib/session';
import { DeleteForm } from './delete-form';

export const metadata: Metadata = { title: t('account.deleteTitle') };

/** Uygulama mağazaları, hesabın web'den de silinebilmesini ister. */
export default async function DeleteAccountPage() {
  const session = await getSession();
  return (
    <Poster title={t('account.deleteTitle')} nav={session?.profile ? 'account' : 'none'}>
      <div className="stack">
        <p>{t('account.deleteIntro')}</p>
        <p>
          <strong>{t('account.deleteForever')}</strong>
        </p>
      </div>
      {session?.profile ? (
        <DeleteForm username={session.profile.username} />
      ) : (
        <div className="stack">
          <p>{t('account.deleteLogin')}</p>
          <Link className="button" href={withNext('/giris', '/hesap-sil')}>
            {t('nav.login')}
          </Link>
        </div>
      )}
    </Poster>
  );
}
