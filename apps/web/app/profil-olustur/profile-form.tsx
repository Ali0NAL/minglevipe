'use client';

import { createProfile } from '@minglevipe/api';
import { profileSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type FormEvent } from 'react';
import { ErrorText } from '@/components/dialog';
import { Mark } from '@/components/mark';
import { browserClient } from '@/lib/supabase-browser';

export function ProfileForm(props: { userId: string; next: string; name: string }) {
  const { userId, next } = props;
  const [displayName, setDisplayName] = useState(props.name);
  const [username, setUsername] = useState('');
  const [isAdult, setIsAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = validate(profileSchema, { displayName, username, isAdult });
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const result = await createProfile(browserClient(), userId, parsed.data);
    if (result.ok) {
      window.location.assign(next);
      return;
    }
    setBusy(false);
    setError(result.error);
  }

  return (
    <form onSubmit={submit} noValidate>
      <label className="field">
        <span>{t('onboarding.displayName')}</span>
        <input
          autoComplete="name"
          maxLength={50}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </label>
      <label className="field">
        <span>{t('onboarding.username')}</span>
        <input
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <small>{t('onboarding.usernameHint')}</small>
      </label>
      <label className="check">
        <input type="checkbox" checked={isAdult} onChange={(e) => setIsAdult(e.target.checked)} />
        <Mark />
        {t('onboarding.adult')}
      </label>
      <ErrorText error={error} />
      <button className="button" disabled={busy} data-busy={busy}>
        {t('common.continue')}
      </button>
    </form>
  );
}
