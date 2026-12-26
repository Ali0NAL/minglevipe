import { acceptFriendRequest, listFriends, removeFriend, sendFriendRequest } from '@minglevipe/api';
import type { Friend, Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useCallback, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Button, Field, IconButton, TextButton } from '@/components/controls';
import { PersonRow } from '@/components/person-row';
import { PersonSheet } from '@/components/person-sheet';
import { Group, Poster } from '@/components/poster';
import { RemoteState } from '@/components/remote-state';
import { Body, ErrorText, Subtitle } from '@/components/text';
import { haptic } from '@/lib/haptics';
import { confirm } from '@/lib/confirm';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function FriendsScreen() {
  const friends = useRemote(useCallback(() => listFriends(supabase), []));
  const [person, setPerson] = useState<Friend | null>(null);
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function run(action: Promise<Result<null>>): Promise<boolean> {
    setBusy(true);
    setSent(false);
    const result = await action;
    setError(result.ok ? null : result.error);
    await friends.reload();
    setBusy(false);
    return result.ok;
  }

  async function send() {
    if (!username.trim()) return setError('error.userNotFound');
    if (await run(sendFriendRequest(supabase, username.trim().replace(/^@/, '')))) {
      haptic.success();
      setUsername('');
      setSent(true);
    }
  }

  const section = (
    title: MessageKey,
    state: Friend['state'],
    actions: (friend: Friend) => ReactNode,
  ) => {
    const people = friends.data?.filter((f) => f.state === state) ?? [];
    if (people.length === 0) return null;
    return (
      <Group gap={4}>
        <Subtitle>{t(title)}</Subtitle>
        <View>
          {people.map((friend, i) => (
            <PersonRow
              key={friend.id}
              first={i === 0}
              name={friend.displayName}
              detail={`@${friend.username}`}
            >
              {actions(friend)}
            </PersonRow>
          ))}
        </View>
      </Group>
    );
  };
  const drop = (friend: Friend, label: MessageKey) => (
    <Button
      small
      tone="second"
      label={t(label)}
      accessibilityLabel={`${t(label)}: ${friend.displayName}`}
      disabled={busy}
      onPress={() => void run(removeFriend(supabase, friend.id))}
    />
  );

  return (
    <Poster title={t('friends.title')} refreshing={friends.refreshing} onRefresh={friends.refresh}>
      {section('friends.incoming', 'incoming', (friend) => (
        <>
          <Button
            small
            label={t('friends.accept')}
            accessibilityLabel={`${t('friends.accept')}: ${friend.displayName}`}
            disabled={busy}
            onPress={() => void run(acceptFriendRequest(supabase, friend.id))}
          />
          {drop(friend, 'friends.decline')}
        </>
      ))}
      <Group gap={4}>
        <Field
          label={t('friends.add')}
          value={username}
          onChangeText={setUsername}
          onSubmitEditing={() => void send()}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={21}
        />
        <Button label={t('friends.send')} disabled={busy} onPress={() => void send()} />
        <ErrorText>{error && t(error)}</ErrorText>
        {sent && <Body accessibilityLiveRegion="polite">{t('friends.sent')}</Body>}
      </Group>
      <RemoteState {...friends} />
      {friends.data?.length === 0 && <Body>{t('friends.empty')}</Body>}
      {section('friends.title', 'friend', (friend) => (
        <IconButton
          icon="more"
          label={t('participants.actions', { name: friend.displayName })}
          onPress={() => setPerson(friend)}
        />
      ))}
      {section('friends.outgoing', 'outgoing', (friend) => drop(friend, 'friends.withdraw'))}
      {person && (
        <PersonSheet
          name={person.displayName}
          userId={person.id}
          onClose={() => setPerson(null)}
          onChanged={friends.reload}
          extra={(act) => (
            <TextButton
              label={t('friends.remove')}
              onPress={async () => {
                const question = t('friends.removeConfirm', { name: person.displayName });
                if (await confirm(question, t('friends.remove'))) {
                  await act(removeFriend(supabase, person.id));
                }
              }}
            />
          )}
        />
      )}
    </Poster>
  );
}
