import { listBlocks, setEmailUpdates, unblockUser } from '@minglevipe/api';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Button, Checkbox, TextButton } from '@/components/controls';
import { PersonRow } from '@/components/person-row';
import { Group, Poster, SheetLine } from '@/components/poster';
import { PushSetting } from '@/components/push-setting';
import { ErrorText, Subtitle } from '@/components/text';
import { signOut } from '@/lib/push';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';
import { openWeb } from '@/lib/web-link';

export default function ProfileScreen() {
  const router = useRouter();
  const { state } = useSession();
  const blocks = useRemote(useCallback(() => listBlocks(supabase), []));
  const [emails, setEmails] = useState<boolean | null>(null);
  const [error, setError] = useState<MessageKey | null>(null);
  if (state.status !== 'ready') return null;
  const { profile } = state;

  async function changeEmails(next: boolean) {
    setEmails(next);
    const result = await setEmailUpdates(supabase, profile.id, next);
    setError(result.ok ? null : result.error);
    if (!result.ok) setEmails(!next); // Kaydedilemeyen seçim ekranda kalmaz.
  }

  async function unblock(id: string) {
    const result = await unblockUser(supabase, id);
    setError(result.ok ? null : result.error);
    await blocks.reload();
  }

  return (
    <Poster title={profile.display_name} sheet={<SheetLine>{`@${profile.username}`}</SheetLine>}>
      <Group>
        <Subtitle>{t('notifications.title')}</Subtitle>
        <PushSetting />
        <Checkbox
          label={t('account.emailUpdates')}
          checked={emails ?? profile.email_updates}
          onChange={(next) => void changeEmails(next)}
        />
        <ErrorText>{error && t(error)}</ErrorText>
      </Group>
      {blocks.data && blocks.data.length > 0 && (
        <Group gap={4}>
          <Subtitle>{t('block.title')}</Subtitle>
          <View>
            {blocks.data.map((person, i) => (
              <PersonRow
                key={person.id}
                first={i === 0}
                name={person.displayName}
                detail={`@${person.username}`}
              >
                <Button
                  small
                  tone="second"
                  label={t('block.remove')}
                  accessibilityLabel={`${t('block.remove')}: ${person.displayName}`}
                  onPress={() => void unblock(person.id)}
                />
              </PersonRow>
            ))}
          </View>
        </Group>
      )}
      <View>
        <TextButton role="link" label={t('nav.privacy')} onPress={() => openWeb('/gizlilik')} />
        <TextButton role="link" label={t('nav.terms')} onPress={() => openWeb('/kosullar')} />
      </View>
      <View>
        <TextButton label={t('common.signOut')} onPress={() => void signOut()} />
        <TextButton danger label={t('account.delete')} onPress={() => router.push('/hesap-sil')} />
      </View>
    </Poster>
  );
}
