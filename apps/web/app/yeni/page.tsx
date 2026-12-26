import { EventForm } from '@/components/event-form';
import { requireProfile } from '@/lib/session';

export default async function NewEventPage() {
  await requireProfile();
  return <EventForm />;
}
