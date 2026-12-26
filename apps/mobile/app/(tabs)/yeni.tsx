import { createEvent } from '@minglevipe/api';
import { deviceTimeZone, emptyDraft, parseEventDraft, type EventDraft } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { EventForm } from '@/components/event-form';
import { haptic } from '@/lib/haptics';
import { supabase } from '@/lib/supabase';

export default function NewEventScreen() {
  const router = useRouter();
  const [formKey, setFormKey] = useState(0);

  async function submit(draft: EventDraft) {
    const parsed = parseEventDraft(draft);
    if (!parsed.ok) return parsed;
    const result = await createEvent(supabase, parsed.data);
    if (result.ok) {
      haptic.success();
      setFormKey((k) => k + 1); // sekme açık kalır; form bir sonraki etkinlik için boşalsın
      router.push({ pathname: '/etkinlik/[id]', params: { id: result.data } });
    }
    return result;
  }

  return (
    <EventForm
      key={formKey}
      heading={t('event.new')}
      going={1}
      initial={emptyDraft(deviceTimeZone())}
      timing="choose"
      submitLabel={t('event.create')}
      onSubmit={submit}
    />
  );
}
