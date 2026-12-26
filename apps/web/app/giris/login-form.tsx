'use client';

import { requestEmailCode, verifyEmailCode } from '@minglevipe/api';
import { codeSchema, emailSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type FormEvent } from 'react';
import { ErrorText } from '@/components/dialog';
import { Poster } from '@/components/poster';
import { withNext } from '@/lib/next-path';
import { browserClient } from '@/lib/supabase-browser';

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = codeSent ? validate(codeSchema, code) : validate(emailSchema, email);
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const result = codeSent
      ? await verifyEmailCode(browserClient(), email, parsed.data)
      : await requestEmailCode(browserClient(), parsed.data);
    if (result.ok && codeSent) {
      // Tam sayfa geçişi: sunucu yeni oturum çerezini görür.
      // Yeni üye önce profilini oluşturur; dolu profilde o sayfa doğrudan next'e gider.
      window.location.assign(withNext('/profil-olustur', next));
      return;
    }
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setEmail(parsed.data);
    setCodeSent(true);
  }

  function changeEmail() {
    setCodeSent(false);
    setCode('');
    setError(null);
  }

  return (
    <Poster
      title={t(codeSent ? 'login.codeTitle' : 'login.title')}
      sheet={
        <p className="sheet-note">
          {codeSent ? t('login.codeIntro', { email }) : t('login.intro')}
        </p>
      }
    >
      <form onSubmit={submit} noValidate>
        {codeSent ? (
          <label key="code" className="field">
            <span>{t('login.code')}</span>
            <input
              autoFocus
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              aria-describedby="login-error"
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
        ) : (
          <label key="email" className="field">
            <span>{t('login.email')}</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              aria-describedby="login-error"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        <ErrorText id="login-error" error={error} />
        <button className="button" disabled={busy} data-busy={busy}>
          {t(codeSent ? 'login.verify' : 'login.sendCode')}
        </button>
        {codeSent && (
          <button type="button" className="text-button" disabled={busy} onClick={changeEmail}>
            {t('login.changeEmail')}
          </button>
        )}
      </form>
    </Poster>
  );
}
