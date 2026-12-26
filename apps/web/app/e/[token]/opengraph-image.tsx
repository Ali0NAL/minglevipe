import { freePlaces, whenWhere } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { getGuestInvite } from '@/lib/guest';
import { shareImage, shareSize } from '@/lib/share-image';

export const size = shareSize;
export const contentType = 'image/png';
export const alt = t('app.name');

/** Yalnızca arkadaşlara açık etkinlikte getGuestInvite hata döner; bilgiler resme de yazılmaz. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const invite = await getGuestInvite((await params).token);
  if (!invite.ok) return shareImage({ title: t('app.name'), line: '', free: null });
  const { event } = invite.data;
  const cancelled = event.status === 'cancelled';
  return shareImage({
    title: event.title,
    line: cancelled ? t('mine.cancelled') : whenWhere(event),
    free: cancelled || event.poll ? null : freePlaces(event),
  });
}
