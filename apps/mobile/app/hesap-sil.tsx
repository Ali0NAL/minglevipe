import { deleteAccount } from '@minglevipe/api';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { Button, Field } from '@/components/controls';
import { Group, Poster } from '@/components/poster';
import { Body, ErrorText } from '@/components/text';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

export default function DeleteAccountScreen() {
  const { state } = useSession();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  if (state.status !== 'ready') return null;
  const { username } = state.profile;

  async function remove() {
    if (typed.trim().toLowerCase() !== username) return setError('account.deleteMismatch');
    setBusy(true);
    const result = await deleteAccount(supabase);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    await supabase.auth.signOut({ scope: 'local' }); // Cihaz kaydı hesapla birlikte silindi.
  }

  return (
    <Poster back title={t('account.deleteTitle')}>
      <Group>
        <Body>{t('account.deleteIntro')}</Body>
        <Body bold>{t('account.deleteForever')}</Body>
      </Group>
      <Group>
        <Field
          label={t('account.deleteTyped', { username })}
          value={typed}
          onChangeText={setTyped}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
        />
        <ErrorText>{error && t(error)}</ErrorText>
        <Button
          tone="danger"
          label={t('account.deleteAction')}
          disabled={busy}
          onPress={() => void remove()}
        />
      </Group>
    </Poster>
  );
}
