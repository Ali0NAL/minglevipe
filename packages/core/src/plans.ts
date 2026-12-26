import { t } from '@minglevipe/i18n';
import type { EventView } from './event';
import { formatEventTime } from './time';

/** Açık oylama ve bu kişi henüz oy vermedi */
export const needsVote = (event: EventView): boolean =>
  event.status === 'polling' &&
  !!event.poll &&
  !event.poll.closedAt &&
  !event.poll.options.some((o) => o.mine);

/** Planlarım ekranı: sıradaki plan büyük, oy bekleyenler altında, ötekiler liste. */
export function arrangePlans(events: EventView[]): {
  next: EventView | null;
  votes: EventView[];
  rest: EventView[];
} {
  const coming = (e: EventView) =>
    e.status === 'scheduled' && (e.isHost || e.myStatus === 'going' || e.myStatus === 'maybe');
  const next =
    events.filter(coming).sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''))[0] ??
    null;
  const votes = events.filter(needsVote);
  return { next, votes, rest: events.filter((e) => e !== next && !votes.includes(e)) };
}

/** Etkinliğin gün ve semt satırı */
export function whenWhere(event: EventView): string {
  const when = event.startsAt ? formatEventTime(event.startsAt, event.timeZone) : t('poll.badge');
  return `${when}, ${event.area}`;
}

export function placesText({ counts, capacity }: EventView): string {
  return capacity
    ? t('event.goingOf', { count: counts.going, capacity })
    : t('event.going', { count: counts.going });
}

/** Boş yer; kontenjan yoksa null */
export const freePlaces = ({ capacity, counts }: EventView): number | null =>
  capacity === null ? null : Math.max(0, capacity - counts.going);

/** Kişinin bu plandaki durumu: kalın bir söz ve yanındaki ayrıntı */
export function myState(event: EventView): { label: string; detail: string } {
  if (event.status === 'cancelled') return { label: t('mine.cancelled'), detail: '' };
  if (event.status === 'polling') {
    if (event.poll?.closedAt && event.isHost) {
      return { label: t('mine.pickDay'), detail: t('mine.waitsForYou') };
    }
    const voters = t('poll.voters', { count: event.poll?.voters ?? 0 });
    return { label: t(needsVote(event) ? 'mine.vote' : 'mine.voted'), detail: voters };
  }
  if (event.isHost) return { label: t('mine.host'), detail: placesText(event) };
  if (event.myStatus === 'waitlisted') {
    return {
      label: t('status.waitlisted'),
      detail: t('mine.queue', { position: event.myQueuePosition ?? '' }),
    };
  }
  if (event.myStatus) return { label: t(`mine.${event.myStatus}`), detail: placesText(event) };
  return { label: t('mine.reply'), detail: t('mine.waiting') };
}

/** İlanın yırtık kenarındaki yazı: kalan yer ya da oylamanın durumu */
export function edgeText(event: EventView): { title: string; detail: string } {
  const { counts, capacity, poll } = event;
  if (event.status === 'cancelled') return { title: t('mine.cancelled'), detail: '' };
  if (poll) {
    return {
      title: t('poll.voters', { count: poll.voters }),
      detail: poll.closedAt
        ? t('poll.closed')
        : t('poll.closes', { date: formatEventTime(poll.closesAt, event.timeZone) }),
    };
  }
  const free = freePlaces(event);
  const others = [
    capacity && t('event.going', { count: counts.going }),
    counts.maybe > 0 && t('event.maybe', { count: counts.maybe }),
    counts.waitlisted > 0 && t('event.waitlisted', { count: counts.waitlisted }),
  ]
    .filter(Boolean)
    .join(', ');
  if (free === null) return { title: t('event.going', { count: counts.going }), detail: others };
  return {
    title: free > 0 ? t('places.left', { count: free }) : t('places.full'),
    detail: `${t('places.capacity', { count: capacity ?? 0 })} ${others}.`,
  };
}
