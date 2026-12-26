import { removeParticipant, setAddressApproval } from '@minglevipe/api';
import type { EventView } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { confirm } from '@/lib/confirm';
import { supabase } from '@/lib/supabase';
import { Button, IconButton, TextButton } from './controls';
import { PersonRow } from './person-row';
import { PersonSheet } from './person-sheet';
import { Group } from './poster';
import { ErrorText, Subtitle } from './text';

type Participant = EventView['participants'][number];

export function Participants(props: {
  event: EventView;
  userId: string;
  onChanged: () => unknown;
}) {
  const { event, onChanged } = props;
  const [error, setError] = useState<MessageKey | null>(null);
  const [person, setPerson] = useState<Participant | null>(null);
  const canApprove = event.isHost && event.hasAddress && event.addressApproval;
  if (event.participants.length === 0) return null;

  async function approve(id: string, approved: boolean) {
    const result = await setAddressApproval(supabase, id, approved);
    setError(result.ok ? null : result.error);
    await onChanged();
  }

  return (
    <Group gap={4}>
      <Subtitle>{t('event.participants')}</Subtitle>
      <View>
        {event.participants.map((p, i) => {
          const badge = p.isHost ? 'event.hostBadge' : p.isGuest ? 'event.guestBadge' : null;
          const isMe = p.userId === props.userId;
          return (
            <PersonRow
              key={p.id}
              first={i === 0}
              name={p.name}
              detail={t(`status.${p.status}`) + (badge ? `, ${t(badge)}` : '')}
            >
              {canApprove && !p.isHost && p.status === 'going' && (
                <Button
                  small
                  tone={p.addressApproved ? 'second' : 'first'}
                  label={t(p.addressApproved ? 'event.unapproveAddress' : 'event.approveAddress')}
                  onPress={() => void approve(p.id, !p.addressApproved)}
                />
              )}
              {!isMe && (event.isHost || p.userId) && (
                <IconButton
                  icon="more"
                  label={t('participants.actions', { name: p.name })}
                  onPress={() => setPerson(p)}
                />
              )}
            </PersonRow>
          );
        })}
      </View>
      <ErrorText>{error && t(error)}</ErrorText>
      {person && (
        <PersonSheet
          name={person.name}
          userId={person.userId}
          onClose={() => setPerson(null)}
          onChanged={onChanged}
          extra={(run) =>
            event.isHost && (
              <TextButton
                label={t('participants.remove')}
                onPress={async () => {
                  const question = t('participants.removeConfirm', { name: person.name });
                  if (await confirm(question, t('participants.remove'))) {
                    await run(removeParticipant(supabase, person.id));
                  }
                }}
              />
            )
          }
        />
      )}
    </Group>
  );
}
