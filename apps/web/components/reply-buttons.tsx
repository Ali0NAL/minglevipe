'use client';

import { isFull, type EventView, type Reply } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { tornSide } from '@minglevipe/tokens';
import { useState } from 'react';
import { Icon } from './icon';

const REPLIES: Reply[] = ['going', 'maybe', 'declined'];

export function ReplyButtons(props: {
  event: EventView;
  busy: boolean;
  onReply: (reply: Reply) => void;
}) {
  const { event } = props;
  const [replied, setReplied] = useState(false);
  const chosen = event.myStatus === 'waitlisted' ? 'going' : event.myStatus;
  return (
    <>
      {event.votedForDate && <p>{t('poll.votedForDate')}</p>}
      {chosen !== 'going' && isFull(event) && <p>{t('reply.full')}</p>}
      <div role="status">
        {event.myStatus && !props.busy && <Stub event={event} fresh={replied} />}
      </div>
      <div className="replies">
        {REPLIES.map((reply) => {
          const strong = chosen ? chosen === reply : reply === 'going';
          return (
            <button
              key={reply}
              type="button"
              className={strong ? 'button' : 'button second'}
              aria-pressed={chosen === reply}
              disabled={props.busy}
              onClick={() => {
                setReplied(true);
                props.onReply(reply);
              }}
            >
              {chosen === reply && <Icon name="check" size={20} />}
              {t(`reply.${reply}`)}
            </button>
          );
        })}
      </div>
      {event.myStatus && <p className="muted">{t('reply.change')}</p>}
    </>
  );
}

/** Koparılan koçan: kişinin elinde kalan cevabı */
function Stub({ event, fresh }: { event: EventView; fresh: boolean }) {
  if (!event.myStatus) return null;
  return (
    <div className={fresh ? 'stub filled fresh' : 'stub filled'}>
      <svg
        className="stub-edge"
        viewBox="0 0 10 100"
        preserveAspectRatio="none"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={tornSide(100)} />
      </svg>
      <p className="display">
        {event.myStatus === 'waitlisted' ? t('status.waitlisted') : t(`mine.${event.myStatus}`)}
      </p>
      {event.myStatus === 'waitlisted' ? (
        <p>{t('reply.waitlisted', { position: event.myQueuePosition ?? '' })}</p>
      ) : (
        event.guestName && <p>{event.guestName}</p>
      )}
    </div>
  );
}
