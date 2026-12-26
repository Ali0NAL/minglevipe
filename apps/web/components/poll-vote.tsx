'use client';

import {
  formatDay,
  formatEventTime,
  formatWeekdayTime,
  type EventView,
  type Poll,
  type Result,
} from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { staggerDelay, voteStripPaths } from '@minglevipe/tokens';
import { useState, type CSSProperties } from 'react';
import { ConfirmButton } from './dialog';
import { Mark } from './mark';

type Props = {
  event: EventView;
  poll: Poll;
  busy: boolean;
  onVote: (optionIds: string[]) => void;
  /** Yalnızca düzenleyende: günü seçer */
  onFinalize?: (optionId: string) => Promise<Result<unknown>>;
};

export function PollVote({ event, poll, busy, onVote, onFinalize }: Props) {
  const [chosen, setChosen] = useState(
    () => new Set(poll.options.filter((o) => o.mine).map((o) => o.id)),
  );
  const closed = poll.closedAt !== null;
  const voted = poll.options.some((o) => o.mine);

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  return (
    <section>
      <h2>{t('poll.title')}</h2>
      <p>{t(closed ? (event.isHost ? 'poll.closedHost' : 'poll.closedGuest') : 'poll.intro')}</p>
      <ul className="days">
        {poll.options.map((option) => (
          <li key={option.id}>
            <label className={closed ? 'day closed' : 'day'}>
              {!closed && (
                <>
                  <input
                    type="checkbox"
                    checked={chosen.has(option.id)}
                    onChange={() => toggle(option.id)}
                  />
                  <Mark />
                </>
              )}
              <span className="day-name">
                <span className="display">{formatDay(option.startsAt, event.timeZone)}</span>
                <small>{formatWeekdayTime(option.startsAt, event.timeZone)}</small>
              </span>
              <VoteStrips votes={option.votes} />
              <span className="day-count">{t('poll.votes', { count: option.votes })}</span>
            </label>
            {onFinalize && (
              <ConfirmButton
                className="text-button"
                label={t('poll.finalize')}
                question={t('poll.finalizeConfirm', {
                  date: formatEventTime(option.startsAt, event.timeZone),
                })}
                confirmLabel={t('poll.finalize')}
                onConfirm={() => onFinalize(option.id)}
              />
            )}
          </li>
        ))}
      </ul>
      {!closed && (
        <button
          type="button"
          className="button"
          disabled={busy}
          data-busy={busy}
          onClick={() => onVote([...chosen])}
        >
          {t('poll.save')}
        </button>
      )}
      <p role="status">{!closed && voted && !busy && t('poll.saved')}</p>
    </section>
  );
}

/** Her oy bir kâğıt şeridi. Sayı yanında yazdığı için ekran okuyucudan gizlidir. */
export function VoteStrips({ votes }: { votes: number }) {
  return (
    <svg
      className="day-votes"
      viewBox="0 0 120 42"
      preserveAspectRatio="xMinYMid meet"
      fill="currentColor"
      aria-hidden="true"
    >
      {voteStripPaths(votes, 118, 42).map((d, i) => (
        <path
          key={i}
          className="vote-strip"
          d={d}
          style={{ '--delay': `${staggerDelay(i)}ms` } as CSSProperties}
        />
      ))}
    </svg>
  );
}
