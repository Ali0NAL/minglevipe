import { redirect } from 'next/navigation';
import { EventForm } from '@/components/event-form';
import { loadEvent } from '@/lib/load-event';
import { requireProfile } from '@/lib/session';

export default async function EditEventPage({ params }: PageProps<'/etkinlik/[id]/duzenle'>) {
  const { client } = await requireProfile();
  const event = await loadEvent(client, (await params).id);
  if (!event.isHost || event.status === 'cancelled') redirect(`/etkinlik/${event.id}`);
  return <EventForm event={event} />;
}
