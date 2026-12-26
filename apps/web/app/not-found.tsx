import { t } from '@minglevipe/i18n';
import Link from 'next/link';
import { Poster } from '@/components/poster';

export default function NotFoundPage() {
  return (
    <Poster title={t('page.notFound')}>
      <p>{t('page.notFoundIntro')}</p>
      <Link className="button" href="/">
        {t('common.home')}
      </Link>
    </Poster>
  );
}
