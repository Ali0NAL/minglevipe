import { t } from '@minglevipe/i18n';
import { EventInfo, EventPoster } from '@/components/event-poster';
import { HostTools, InviteLink } from '@/components/host-tools';
import { MemberReply } from '@/components/member-reply';
import { Participants } from '@/components/participants';
import { MemberReportButton } from '@/components/report';
import { loadEvent } from '@/lib/load-event';
import { requireProfile } from '@/lib/session';

export default async function EventPage({ params }: PageProps<'/etkinlik/[id]'>) {
  const { client, userId } = await requireProfile();
  const event = await loadEvent(client, (await params).id);
  const manages = event.isHost && event.status !== 'cancelled';
  return (
    <EventPoster event={event} nav="plans">
      <MemberReply event={event} target={{ eventId: event.id }} />
      {manages && <InviteLink event={event} />}
      <EventInfo event={event} calendarHref={`/etkinlik/${event.id}/takvim.ics`} />
      <Participants event={event} userId={userId} />
      {event.canChat && <p className="muted">{t('chat.mobileOnly')}</p>}
      {manages && <HostTools event={event} />}
      {!event.isHost && <MemberReportButton label={t('report.event')} type="event" id={event.id} />}
    </EventPoster>
  );
}
