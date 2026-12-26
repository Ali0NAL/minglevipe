'use client';

import { t } from '@minglevipe/i18n';
import { useActionState } from 'react';
import { ErrorText } from '@/components/dialog';
import { stopEmailsAction } from './actions';

export function StopForm({ mailId }: { mailId: string }) {
  const [result, action, pending] = useActionState(() => stopEmailsAction(mailId), null);
  if (result?.ok) return <p role="status">{t('mailStop.done')}</p>;
  return (
    <form action={action}>
      <p>{t('mailStop.intro')}</p>
      <ErrorText error={result ? result.error : null} />
      <button className="button" disabled={pending} data-busy={pending}>
        {t('mailStop.action')}
      </button>
    </form>
  );
}
