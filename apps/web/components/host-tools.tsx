'use client';

import { cancelEvent, createEventLink } from '@minglevipe/api';
import type { EventView } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { browserClient } from '@/lib/supabase-browser';
import { CopyField } from './copy-field';
import { ConfirmButton, ErrorText } from './dialog';

/** Düzenleyenin paylaşacağı davet linki. */
export function InviteLink({ event }: { event: EventView }) {
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function newLink(revokeOld: boolean) {
    setBusy(true);
    const result = await createEventLink(browserClient(), event.id, revokeOld);
    setBusy(false);
    setError(result.ok ? null : result.error);
    if (result.ok) setUrl(`${window.location.origin}/e/${result.data}`);
    return result;
  }

  return (
    <section>
      <h2>{t('link.title')}</h2>
      <p>{t(event.visibility === 'friends' ? 'link.introFriends' : 'link.intro')}</p>
      {url ? (
        <CopyField label={t('link.title')} value={url} />
      ) : (
        <button
          className="button"
          disabled={busy}
          data-busy={busy}
          onClick={() => void newLink(false)}
        >
          {t('link.create')}
        </button>
      )}
      <ErrorText error={error} />
      <ConfirmButton
        className="faint-button"
        label={t('link.revoke')}
        question={t('link.revokeConfirm')}
        confirmLabel={t('link.create')}
        onConfirm={() => newLink(true)}
      />
    </section>
  );
}

export function HostTools({ event }: { event: EventView }) {
  const router = useRouter();
  async function cancel() {
    const result = await cancelEvent(browserClient(), event.id);
    if (result.ok) router.refresh();
    return result;
  }
  return (
    <div>
      <Link className="text-button" href={`/etkinlik/${event.id}/duzenle`}>
        {t('event.edit')}
      </Link>
      <br />
      <ConfirmButton
        className="text-button danger"
        label={t('event.cancel')}
        question={t('event.cancelConfirm')}
        confirmLabel={t('event.cancel')}
        danger
        onConfirm={cancel}
      />
    </div>
  );
}
