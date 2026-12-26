import { getEvent, updateEvent } from '@minglevipe/api';
import { draftFromEvent, parseEventEdit, type EventDraft, type EventView } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { EventForm } from '@/components/event-form';
import { Poster } from '@/components/poster';
import { RemoteState } from '@/components/remote-state';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: event, error, reload } = useRemote(useCallback(() => getEvent(supabase, id), [id]));

  async function submit(current: EventView, draft: EventDraft) {
    const parsed = parseEventEdit(current, draft);
    if (!parsed.ok) return parsed;
    const result = await updateEvent(supabase, id, parsed.data);
    if (result.ok) router.back();
    return result;
  }

  if (!event?.isHost) {
    return (
      <Poster back title={t('event.edit')}>
        <RemoteState data={event} error={error} reload={reload} />
      </Poster>
    );
  }
  return (
    <EventForm
      back
      heading={t('event.edit')}
      going={event.counts.going}
      initial={draftFromEvent(event)}
      timing={event.status === 'polling' ? 'none' : 'date'}
      submitLabel={t('common.save')}
      onSubmit={(draft) => submit(event, draft)}
    />
  );
}
