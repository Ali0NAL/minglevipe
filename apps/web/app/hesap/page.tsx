import { listBlocks } from '@minglevipe/api';
import { t } from '@minglevipe/i18n';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Poster } from '@/components/poster';
import { requireProfile } from '@/lib/session';
import { Blocks, EmailUpdates, SignOut } from './settings';

export const metadata: Metadata = { title: t('account.title') };

export default async function AccountPage() {
  const { client, profile } = await requireProfile();
  const blocks = await listBlocks(client);
  if (!blocks.ok) throw new Error('Engellenenler okunamadı');
  return (
    <Poster
      nav="account"
      title={profile.display_name}
      sheet={<p className="sheet-when">@{profile.username}</p>}
    >
      <section>
        <h2>{t('notifications.title')}</h2>
        <EmailUpdates userId={profile.id} initial={profile.email_updates} />
      </section>
      <section>
        <h2>{t('block.title')}</h2>
        {blocks.data.length ? <Blocks people={blocks.data} /> : <p>{t('block.empty')}</p>}
      </section>
      <div>
        <SignOut />
        <br />
        <Link className="text-button danger" href="/hesap-sil">
          {t('account.delete')}
        </Link>
      </div>
      <footer className="footer">
        <Link href="/gizlilik">{t('nav.privacy')}</Link>
        <Link href="/kosullar">{t('nav.terms')}</Link>
      </footer>
    </Poster>
  );
}
