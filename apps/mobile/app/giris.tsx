import { requestEmailCode, verifyEmailCode } from '@minglevipe/api';
import { codeSchema, emailSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, TextButton } from '@/components/controls';
import { Group, Poster } from '@/components/poster';
import { Body, ErrorText } from '@/components/text';
import { useTheme } from '@/components/theme';
import { openWeb } from '@/lib/web-link';
import { supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function submit() {
    const parsed = codeSent ? validate(codeSchema, code) : validate(emailSchema, email);
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const result = codeSent
      ? await verifyEmailCode(supabase, email, parsed.data)
      : await requestEmailCode(supabase, parsed.data);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    // Kod doğruysa SessionProvider oturumu görür ve ekranı değiştirir.
    if (codeSent) return;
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
        <Body color={theme.onPrimary} style={{ marginTop: 8 }}>
          {codeSent ? t('login.codeIntro', { email }) : t('login.intro')}
        </Body>
      }
    >
      <Group gap={18}>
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
            key="email"
            label={t('login.email')}
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={() => void submit()}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
        )}
        <ErrorText>{error && t(error)}</ErrorText>
        <Button
          label={t(codeSent ? 'login.verify' : 'login.sendCode')}
          onPress={() => void submit()}
          disabled={busy}
        />
        {codeSent && (
          <TextButton label={t('login.changeEmail')} onPress={changeEmail} disabled={busy} />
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
