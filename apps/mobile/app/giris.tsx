import { requestCode, verifyCode, type LoginMethods, type SocialProvider } from '@minglevipe/api';
import { codeSchema, emailSchema, phoneSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Field, ProviderButton, TextButton } from '@/components/controls';
import { Group, Poster } from '@/components/poster';
import { Body, Display, ErrorText } from '@/components/text';
import { useTheme } from '@/components/theme';
import { openLoginMethods, socialLogin } from '@/lib/social-login';
import { supabase } from '@/lib/supabase';
import { openWeb } from '@/lib/web-link';

export default function LoginScreen() {
  const theme = useTheme();
  const [methods, setMethods] = useState<LoginMethods>({ social: [], phone: false });
  const [way, setWay] = useState<'email' | 'phone'>('email');
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  const byPhone = way === 'phone';
  const withSocial = methods.social.length > 0;

  useEffect(() => {
    void openLoginMethods().then(setMethods);
  }, []);

  async function social(provider: SocialProvider) {
    setError(null);
    setBusy(true);
    const result = await socialLogin(provider);
    setBusy(false);
    // Giriş tamamlandıysa SessionProvider oturumu görür ve ekranı değiştirir.
    if (!result.ok) setError(result.error);
  }

  async function submit() {
    const parsed = codeSent
      ? validate(codeSchema, code)
      : validate(byPhone ? phoneSchema : emailSchema, address);
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const to = codeSent ? address : parsed.data;
    const contact = byPhone ? { phone: to } : { email: to };
    const result = codeSent
      ? await verifyCode(supabase, contact, parsed.data)
      : await requestCode(supabase, contact);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    // Kod doğruysa SessionProvider oturumu görür ve ekranı değiştirir.
    if (codeSent) return;
    setAddress(parsed.data);
    setCodeSent(true);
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
    : t(byPhone ? 'login.phoneIntro' : withSocial ? 'login.socialIntro' : 'login.intro');

  return (
    <Poster
      title={t(codeSent ? 'login.codeTitle' : 'login.title')}
      sheet={
        <Body color={theme.onPrimary} style={{ marginTop: 8 }}>
          {intro}
        </Body>
      }
    >
      {!codeSent && withSocial && (
        <Group gap={10}>
          {methods.social.map((provider) => (
            <ProviderButton
              key={provider}
              provider={provider}
              label={t(`login.with.${provider}`)}
              disabled={busy}
              onPress={() => void social(provider)}
            />
          ))}
        </Group>
      )}
      <Group gap={18}>
        {!codeSent && withSocial && <Display size={28}>{t('login.orEmail')}</Display>}
        {codeSent ? (
          <Field
            key="code"
            label={t('login.code')}
            value={code}
            onChangeText={setCode}
            onSubmitEditing={() => void submit()}
            autoFocus
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={6}
          />
        ) : (
          <Field
            key={way}
            label={t(byPhone ? 'login.phone' : 'login.email')}
            hint={byPhone ? t('login.phoneHint') : undefined}
            value={address}
            onChangeText={setAddress}
            onSubmitEditing={() => void submit()}
            autoCapitalize="none"
            autoComplete={byPhone ? 'tel' : 'email'}
            keyboardType={byPhone ? 'phone-pad' : 'email-address'}
          />
        )}
        <ErrorText>{error && t(error)}</ErrorText>
        <Button
          label={t(codeSent ? 'login.verify' : 'login.sendCode')}
          onPress={() => void submit()}
          disabled={busy}
        />
        {codeSent ? (
          <TextButton
            label={t(byPhone ? 'login.changePhone' : 'login.changeEmail')}
            onPress={() => back()}
            disabled={busy}
          />
        ) : (
          methods.phone && (
            <TextButton
              label={t(byPhone ? 'login.useEmail' : 'login.usePhone')}
              onPress={() => back(byPhone ? 'email' : 'phone')}
              disabled={busy}
            />
          )
        )}
      </Group>
      {!codeSent && (
        <View style={{ flexDirection: 'row', gap: 24 }}>
          <TextButton
            faint
            role="link"
            label={t('nav.privacy')}
            onPress={() => openWeb('/gizlilik')}
          />
          <TextButton
            faint
            role="link"
            label={t('nav.terms')}
            onPress={() => openWeb('/kosullar')}
          />
        </View>
      )}
    </Poster>
  );
}
