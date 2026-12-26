import { cancelEvent, createEventLink } from '@minglevipe/api';
import type { EventView } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { confirm } from '@/lib/confirm';
import { inviteUrl } from '@/lib/invite-link';
import { supabase } from '@/lib/supabase';
import { Button, Field, TextButton } from './controls';
import { Group } from './poster';
import { Body, ErrorText, Subtitle } from './text';

export function HostTools({ event, onChanged }: { event: EventView; onChanged: () => unknown }) {
  const router = useRouter();
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function shareLink(link: string) {
    try {
      await Share.share({ message: t('link.shareText', { title: event.title, url: link }) });
    } catch {
      // Paylaşım penceresi açılamazsa link ekranda seçilebilir durur.
    }
  }

  async function newLink(revokeOld: boolean) {
    if (revokeOld && !(await confirm(t('link.revokeConfirm'), t('common.continue')))) return;
    setBusy(true);
    const result = await createEventLink(supabase, event.id, revokeOld);
    setBusy(false);
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    const link = inviteUrl(result.data);
    setUrl(link);
    await shareLink(link);
  }

  async function cancel() {
    if (!(await confirm(t('event.cancelConfirm'), t('event.cancel')))) return;
    setBusy(true);
    const result = await cancelEvent(supabase, event.id);
    setError(result.ok ? null : result.error);
    await onChanged();
    setBusy(false);
  }

  return (
    <Group>
      <Subtitle>{t('link.title')}</Subtitle>
      <Body>{t(event.visibility === 'friends' ? 'link.introFriends' : 'link.intro')}</Body>
      {url && <Field label={t('link.title')} value={url} readOnly selectTextOnFocus />}
      <Button
        label={t('link.share')}
        disabled={busy}
        onPress={() => void (url ? shareLink(url) : newLink(false))}
      />
      <TextButton
        faint
        label={t('link.revoke')}
        disabled={busy}
        onPress={() => void newLink(true)}
      />
      <ErrorText>{error && t(error)}</ErrorText>
      <TextButton
        label={t('event.edit')}
        onPress={() => router.push({ pathname: '/duzenle/[id]', params: { id: event.id } })}
      />
      <TextButton danger label={t('event.cancel')} disabled={busy} onPress={() => void cancel()} />
    </Group>
  );
}
