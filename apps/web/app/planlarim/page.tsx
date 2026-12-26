import { getMyEvents } from '@minglevipe/api';
import {
  arrangePlans,
  edgeText,
  formatDay,
  formatEventTime,
  formatWeekdayTime,
  freePlaces,
  isUnanswered,
  myState,
  whenWhere,
  type EventView,
} from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import type { Metadata } from 'next';
import Link from 'next/link';
import { VoteStrips } from '@/components/poll-vote';
import { Poster } from '@/components/poster';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: t('plans.title') };

export default async function PlansPage() {
  const { client } = await requireProfile();
  const events = await getMyEvents(client);
  if (!events.ok) throw new Error('Etkinlikler okunamadı');
  const { next, votes, rest } = arrangePlans(events.data);
  const create = (
    <Link className={next ? 'button second' : 'button'} href="/yeni">
      {t('event.new')}
    </Link>
  );

  const content = (
    <>
      {votes.map((event) => (
        <VoteCall key={event.id} event={event} />
      ))}
      {rest.length > 0 && (
        <ul className="rows plans">
          {rest.map((event) => (
            <PlanRow key={event.id} event={event} />
          ))}
        </ul>
      )}
      {create}
    </>
  );

  if (!next) {
    return (
      <Poster
        nav="plans"
        title={t(events.data.length ? 'plans.title' : 'plans.empty')}
        sheet={events.data.length === 0 && <p className="sheet-note">{t('plans.emptyIntro')}</p>}
      >
        {content}
      </Poster>
    );
  }

  const state = myState(next);
  return (
    <Poster
      nav="plans"
      title={next.title}
      free={freePlaces(next)}
      stripText={next.startsAt ? formatEventTime(next.startsAt, next.timeZone) : undefined}
      sheet={
        <>
          <p className="sheet-when">{whenWhere(next)}</p>
          <p style={{ marginTop: 14 }}>
            <Link className="button on-sheet small" href={`/etkinlik/${next.id}`}>
              {t('mail.open')}
            </Link>
          </p>
        </>
      }
      edge={
        <>
          <p className="display">{state.label}</p>
          <p>{next.capacity ? edgeText(next).title : state.detail}</p>
        </>
      }
    >
      {content}
    </Poster>
  );
}

/** Oyu beklenen oylama */
function VoteCall({ event }: { event: EventView }) {
  if (!event.poll) return null;
  return (
    <section>
      <div className="vote-head">
        <div>
          <h2>{event.title}</h2>
          <p>
            {t('plans.voteUntil', { date: formatEventTime(event.poll.closesAt, event.timeZone) })}
          </p>
        </div>
        <Link
          className="button small"
          href={`/etkinlik/${event.id}`}
          aria-label={`${t('plans.vote')}: ${event.title}`}
        >
          {t('plans.vote')}
        </Link>
      </div>
      <ul className="vote-days">
        {event.poll.options.map((option) => (
          <li key={option.id}>
            <p className="display">{formatDay(option.startsAt, event.timeZone)}</p>
            <small>{formatWeekdayTime(option.startsAt, event.timeZone)}</small>
            <VoteStrips votes={option.votes} />
            <strong>{t('poll.votes', { count: option.votes })}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PlanRow({ event }: { event: EventView }) {
  const state = myState(event);
  return (
    <li>
      <Link className="plan" href={`/etkinlik/${event.id}`}>
        <div>
          <h3>
            {isUnanswered(event)
              ? t('plans.friendInvite', { title: event.title, name: event.hostName })
              : event.title}
          </h3>
          <p>{whenWhere(event)}</p>
        </div>
        <div className="plan-state">
          <p className="display">{state.label}</p>
          <p>{state.detail}</p>
        </div>
      </Link>
    </li>
  );
}
