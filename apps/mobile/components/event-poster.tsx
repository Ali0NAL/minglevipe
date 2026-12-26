import { edgeText, formatEventTime, freePlaces, type EventView } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import type { ReactNode } from 'react';
import { Poster, SheetLine } from './poster';
import { Body, Display } from './text';
import { useTheme } from './theme';

export function EventPoster(props: {
  event: EventView;
  refreshing: boolean;
  onRefresh: () => unknown;
  children: ReactNode;
}) {
  const { event } = props;
  const theme = useTheme();
  const off = event.status === 'cancelled';
  const when = event.startsAt && formatEventTime(event.startsAt, event.timeZone);
  const edge = edgeText(event);
  const ink = off ? theme.background : theme.onPrimary;
  return (
    <Poster
      back
      title={event.title}
      off={off}
      free={off || event.poll ? null : freePlaces(event)}
      stripText={when ?? undefined}
      refreshing={props.refreshing}
      onRefresh={props.onRefresh}
      sheet={
        <>
          <SheetLine off={off}>{`${when ?? t('poll.badge')}\n${event.area}`}</SheetLine>
          <Body color={ink} style={{ marginTop: 6 }}>
            {event.isHost ? t('event.youHost') : t('event.host', { name: event.hostName })}
            {event.visibility === 'friends' ? `\n${t('event.friendsBadge')}` : ''}
          </Body>
        </>
      }
      edge={
        <>
          <Display size={44}>{edge.title}</Display>
          {edge.detail !== '' && <Body>{edge.detail}</Body>}
        </>
      }
    >
      {props.children}
    </Poster>
  );
}
