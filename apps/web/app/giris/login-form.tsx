'use client';

import {
  requestCode,
  socialLoginUrl,
  verifyCode,
  type LoginMethods,
  type SocialProvider,
} from '@minglevipe/api';
import { codeSchema, emailSchema, phoneSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { brandIcons } from '@minglevipe/tokens';
import { useEffect, useState, type FormEvent } from 'react';
import { ErrorText } from '@/components/dialog';
import { Poster } from '@/components/poster';
import { withNext } from '@/lib/next-path';
import { browserClient } from '@/lib/supabase-browser';

export function LoginForm(props: {
  next: string;
  methods: LoginMethods;
  /** Google gibi bir sağlayıcıdan hatayla dönüldü */
  failed: boolean;
}) {
  const { next, methods } = props;
  const [way, setWay] = useState<'email' | 'phone'>('email');
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(props.failed ? 'error.socialLogin' : null);
  const byPhone = way === 'phone';

  useEffect(() => {
    // Google sayfasından geri tuşuyla dönülünce tarayıcı eski sayfayı kilitli hâliyle gösterir.
    const unlock = (event: PageTransitionEvent) => event.persisted && setBusy(false);
    window.addEventListener('pageshow', unlock);
    return () => window.removeEventListener('pageshow', unlock);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = codeSent
      ? validate(codeSchema, code)
      : validate(byPhone ? phoneSchema : emailSchema, address);
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const to = codeSent ? address : parsed.data;
    const contact = byPhone ? { phone: to } : { email: to };
    const result = codeSent
      ? await verifyCode(browserClient(), contact, parsed.data)
      : await requestCode(browserClient(), contact);
    if (result.ok && codeSent) {
      // Tam sayfa geçişi: sunucu yeni oturum çerezini görür.
      // Yeni üye önce profilini oluşturur; dolu profilde o sayfa doğrudan next'e gider.
      window.location.assign(withNext('/profil-olustur', next));
      return;
    }
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setAddress(parsed.data);
    setCodeSent(true);
  }

  async function social(provider: SocialProvider) {
    setError(null);
    setBusy(true);
    const back = window.location.origin + withNext('/giris/tamamla', next);
    const result = await socialLoginUrl(browserClient(), provider, back);
    if (result.ok) return window.location.assign(result.data);
    setBusy(false);
    setError(result.error);
  }

  function back(to = way) {
    if (to !== way) setAddress('');
    setWay(to);
    setCodeSent(false);
    setCode('');
    setError(null);
  }

  const intro = codeSent
    ? byPhone
      ? t('login.phoneCodeIntro', { phone: address })
      : t('login.codeIntro', { email: address })
    : t(
        byPhone
          ? 'login.phoneIntro'
          : methods.social.length > 0
            ? 'login.socialIntro'
            : 'login.intro',
      );

  return (
    <Poster
      title={t(codeSent ? 'login.codeTitle' : 'login.title')}
      sheet={<p className="sheet-note">{intro}</p>}
    >
      {!codeSent && methods.social.length > 0 && (
        <div className="providers">
          {methods.social.map((provider) => (
            <button
              key={provider}
              type="button"
              className="button provider"
              disabled={busy}
              onClick={() => void social(provider)}
            >
              <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true">
                {brandIcons[provider].map(({ d, color }) => (
                  <path key={d} d={d} fill={color} fillRule="evenodd" />
                ))}
              </svg>
              {t(`login.with.${provider}`)}
            </button>
          ))}
        </div>
      )}
      <form key={codeSent ? 'code' : way} className="step" onSubmit={submit} noValidate>
        {!codeSent && methods.social.length > 0 && <h2 className="or">{t('login.orEmail')}</h2>}
        {codeSent ? (
          <label className="field">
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
          <label className="field">
            <span>{t(byPhone ? 'login.phone' : 'login.email')}</span>
            {byPhone && <small>{t('login.phoneHint')}</small>}
            <input
              type={byPhone ? 'tel' : 'email'}
              autoComplete={byPhone ? 'tel' : 'email'}
              value={address}
              aria-describedby="login-error"
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
        )}
        <ErrorText id="login-error" error={error} />
        <button className="button" disabled={busy} data-busy={busy}>
          {t(codeSent ? 'login.verify' : 'login.sendCode')}
        </button>
        {codeSent ? (
          <button type="button" className="text-button" disabled={busy} onClick={() => back()}>
            {t(byPhone ? 'login.changePhone' : 'login.changeEmail')}
          </button>
        ) : (
          methods.phone && (
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => back(byPhone ? 'email' : 'phone')}
            >
              {t(byPhone ? 'login.useEmail' : 'login.usePhone')}
            </button>
          )
        )}
      </form>
    </Poster>
  );
}
