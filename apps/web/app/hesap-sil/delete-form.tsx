'use client';

import { deleteAccount } from '@minglevipe/api';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type FormEvent } from 'react';
import { ErrorText } from '@/components/dialog';
import { browserClient } from '@/lib/supabase-browser';

export function DeleteForm({ username }: { username: string }) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (typed.trim().toLowerCase() !== username) return setError('account.deleteMismatch');
    setBusy(true);
    const result = await deleteAccount(browserClient());
    setBusy(false);
    if (!result.ok) return setError(result.error);
    await browserClient().auth.signOut({ scope: 'local' });
    setDone(true);
  }

  if (done) return <p role="status">{t('account.deleted')}</p>;
  return (
    <form onSubmit={submit} noValidate>
      <label className="field">
        <span>{t('account.deleteTyped', { username })}</span>
        <input
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
        />
      </label>
      <ErrorText error={error} />
      <button className="button danger" disabled={busy} data-busy={busy}>
        {t('account.deleteAction')}
      </button>
    </form>
  );
}
