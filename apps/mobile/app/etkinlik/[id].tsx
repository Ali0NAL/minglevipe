import { getEvent } from '@minglevipe/api';
import { t } from '@minglevipe/i18n';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Button } from '@/components/controls';
import { EventDetails } from '@/components/event-details';
import { EventPoster } from '@/components/event-poster';
import { EventReply } from '@/components/event-reply';
import { HostTools } from '@/components/host-tools';
import { Participants } from '@/components/participants';
import { Poster } from '@/components/poster';
import { RemoteState } from '@/components/remote-state';
import { ReportEvent } from '@/components/report-event';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state } = useSession();
  const remote = useRemote(useCallback(() => getEvent(supabase, id), [id]));
  const { data: event, reload } = remote;
  if (!event || state.status !== 'ready') {
    return (
      <Poster back title={t('event.about')}>
        <RemoteState {...remote} />
      </Poster>
    );
  }
  return (
    <EventPoster event={event} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <RemoteState {...remote} />
      <EventReply event={event} target={{ eventId: id }} onChanged={reload} />
      {event.canChat && (
        <Button
          tone="second"
          icon="chat"
          label={t('chat.open')}
          onPress={() => router.push({ pathname: '/sohbet/[id]', params: { id } })}
        />
      )}
      <EventDetails event={event} />
      <Participants event={event} userId={state.profile.id} onChanged={reload} />
      {event.isHost && event.status !== 'cancelled' && (
        <HostTools event={event} onChanged={reload} />
      )}
      <ReportEvent event={event} />
    </EventPoster>
  );
}
