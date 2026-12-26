import { getInvite } from '@minglevipe/api';
import { t } from '@minglevipe/i18n';
import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { EventDetails } from '@/components/event-details';
import { EventPoster } from '@/components/event-poster';
import { EventReply } from '@/components/event-reply';
import { Poster } from '@/components/poster';
import { RemoteState } from '@/components/remote-state';
import { ReportEvent } from '@/components/report-event';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function InviteScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const invite = useRemote(useCallback(() => getInvite(supabase, token), [token]));
  const event = invite.data;
  if (!event) {
    return (
      <Poster back title={t('link.title')}>
        <RemoteState {...invite} />
      </Poster>
    );
  }
  return (
    <EventPoster event={event} refreshing={invite.refreshing} onRefresh={invite.refresh}>
      <RemoteState {...invite} />
      <EventReply event={event} target={{ token }} onChanged={invite.reload} />
      <EventDetails event={event} />
      <ReportEvent event={event} />
    </EventPoster>
  );
}
