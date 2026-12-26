import { createProfile } from '@minglevipe/api';
import { profileSchema, validate } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { Button, Checkbox, Field, TextButton } from '@/components/controls';
import { Group, Poster } from '@/components/poster';
import { ErrorText } from '@/components/text';
import { signOut } from '@/lib/push';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

export default function CreateProfileScreen() {
  const { state, reload } = useSession();
  const [displayName, setDisplayName] = useState(
    state.status === 'noProfile' ? state.suggestedName : '',
  );
  const [username, setUsername] = useState('');
  const [isAdult, setIsAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  if (state.status !== 'noProfile') return null;
  const { userId } = state;

  async function submit() {
    const parsed = validate(profileSchema, { displayName, username, isAdult });
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    setBusy(true);
    const result = await createProfile(supabase, userId, parsed.data);
    setBusy(false);
    if (result.ok) reload();
    else setError(result.error);
  }

  return (
    <Poster title={t('onboarding.title')}>
      <Group gap={20}>
        <Field
          label={t('onboarding.displayName')}
          value={displayName}
          onChangeText={setDisplayName}
          autoComplete="name"
          maxLength={50}
        />
        <Field
          label={t('onboarding.username')}
          hint={t('onboarding.usernameHint')}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoComplete="username-new"
          autoCorrect={false}
          maxLength={20}
        />
        <Checkbox label={t('onboarding.adult')} checked={isAdult} onChange={setIsAdult} />
        <ErrorText>{error && t(error)}</ErrorText>
        <Button label={t('common.continue')} onPress={() => void submit()} disabled={busy} />
        <TextButton label={t('common.signOut')} onPress={() => void signOut()} />
      </Group>
    </Poster>
  );
}
