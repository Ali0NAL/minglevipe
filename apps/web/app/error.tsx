'use client';

import { t } from '@minglevipe/i18n';
import { Poster } from '@/components/poster';

export default function ErrorPage() {
  return (
    <Poster title={t('page.errorTitle')}>
      <p role="alert">{t('error.generic')}</p>
      <button className="button" onClick={() => window.location.reload()}>
        {t('common.retry')}
      </button>
    </Poster>
  );
}
