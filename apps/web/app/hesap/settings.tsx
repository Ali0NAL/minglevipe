'use client';

import { setEmailUpdates, unblockUser } from '@minglevipe/api';
import type { Person } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorText } from '@/components/dialog';
import { Mark } from '@/components/mark';
import { browserClient } from '@/lib/supabase-browser';

export function EmailUpdates({ userId, initial }: { userId: string; initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [error, setError] = useState<MessageKey | null>(null);

  async function change(next: boolean) {
    setEnabled(next);
    const result = await setEmailUpdates(browserClient(), userId, next);
    setError(result.ok ? null : result.error);
    if (!result.ok) setEnabled(!next); // Kaydedilemeyen seçim ekranda kalmaz.
  }

  return (
    <>
      <label className="check">
        <input type="checkbox" checked={enabled} onChange={(e) => void change(e.target.checked)} />
        <Mark />
        {t('account.emailUpdates')}
      </label>
      <ErrorText error={error} />
    </>
  );
}

export function Blocks({ people }: { people: Person[] }) {
  const router = useRouter();
  const [error, setError] = useState<MessageKey | null>(null);

  async function unblock(id: string) {
    const result = await unblockUser(browserClient(), id);
    setError(result.ok ? null : result.error);
    router.refresh();
  }

  return (
    <>
      <ul className="rows">
        {people.map((person) => (
          <li key={person.id}>
            <div>
              <strong>{person.displayName}</strong>
              <br />
              <small>@{person.username}</small>
            </div>
            <button
              className="button second small"
              aria-label={`${t('block.remove')}: ${person.displayName}`}
              onClick={() => void unblock(person.id)}
            >
              {t('block.remove')}
            </button>
          </li>
        ))}
      </ul>
      <ErrorText error={error} />
    </>
  );
}

export function SignOut() {
  async function signOut() {
    // Yalnızca bu cihazdan çıkar; diğer cihazlardaki oturumlar açık kalır.
    await browserClient().auth.signOut({ scope: 'local' });
    window.location.assign('/');
  }
  return (
    <button className="text-button" onClick={signOut}>
      {t('common.signOut')}
    </button>
  );
}
