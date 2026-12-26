import { edgeText, formatEventTime, freePlaces, type EventView } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import type { ReactNode } from 'react';
import { Icon } from './icon';
import { Poster } from './poster';

export function EventPoster(props: {
  event: EventView;
  nav?: 'plans' | 'none';
  children: ReactNode;
}) {
  const { event } = props;
  const cancelled = event.status === 'cancelled';
  const when = event.startsAt && formatEventTime(event.startsAt, event.timeZone);
  const edge = edgeText(event);
  return (
    <Poster
      title={event.title}
      nav={props.nav}
      off={cancelled}
      free={cancelled || event.poll ? null : freePlaces(event)}
      stripText={when ?? undefined}
      sheet={
        <>
          <p className="sheet-when">
            {event.startsAt ? <time dateTime={event.startsAt}>{when}</time> : t('poll.badge')}
            <br />
            {event.area}
          </p>
          <p className="sheet-note">
            {event.isHost ? t('event.youHost') : t('event.host', { name: event.hostName })}
            {event.visibility === 'friends' && (
              <>
                <br />
                {t('event.friendsBadge')}
              </>
            )}
          </p>
        </>
      }
      edge={
        <>
          <p className="display">{edge.title}</p>
          {edge.detail && <p>{edge.detail}</p>}
        </>
      }
    >
      {props.children}
    </Poster>
  );
}

/** Açıklama, adres ve takvim bağlantısı. */
export function EventInfo({ event, calendarHref }: { event: EventView; calendarHref: string }) {
  const pending = event.myStatus === 'going' && event.addressApproval;
  const inCalendar = event.startsAt && event.status !== 'cancelled';
  if (!event.description && !event.hasAddress && !inCalendar) return null;
  return (
    <section aria-label={t('event.about')}>
      {event.description && <p className="prewrap">{event.description}</p>}
      {event.hasAddress && (
        <div>
          <h3>{t('event.addressTitle')}</h3>
          {event.address ? (
            <p>
              <strong>{event.address}</strong>
            </p>
          ) : (
            <p className="muted">{t(pending ? 'event.addressPending' : 'event.addressLocked')}</p>
          )}
        </div>
      )}
      {inCalendar && (
        // Dosya indirmesi; Next.js yönlendirmesi kullanılmaz.
        <a className="text-button" href={calendarHref}>
          <Icon name="calendar" />
          {t('event.addToCalendar')}
        </a>
      )}
    </section>
  );
}
