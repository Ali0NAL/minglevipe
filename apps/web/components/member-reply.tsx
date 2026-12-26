'use client';

import { finalizePoll, respond, vote, type EventRef } from '@minglevipe/api';
import { replyState, type EventView, type Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { browserClient } from '@/lib/supabase-browser';
import { ErrorText } from './dialog';
import { PollVote } from './poll-vote';
import { ReplyButtons } from './reply-buttons';

/** Üyenin oyu ya da cevabı. */
export function MemberReply({ event, target }: { event: EventView; target: EventRef }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<MessageKey | null>(null);

  const state = replyState(event);
  if (state === 'cancelled') return null;
  if (state === 'started') return <p>{t('event.started')}</p>;
  if (event.isHost && !event.poll) return null;

  function run(action: () => Promise<Result<unknown>>) {
    startTransition(async () => {
      const result = await action();
      setError(result.ok ? null : result.error);
      router.refresh();
    });
  }

  async function finalize(id: string) {
    const result = await finalizePoll(browserClient(), event.id, id);
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <div className="stack">
      {event.poll ? (
        <PollVote
          event={event}
          poll={event.poll}
          busy={pending}
          onVote={(ids) => run(() => vote(browserClient(), target, ids))}
          onFinalize={event.isHost ? finalize : undefined}
        />
      ) : (
        <>
          <h2>{t('reply.title')}</h2>
          <ReplyButtons
            event={event}
            busy={pending}
            onReply={(reply) => run(() => respond(browserClient(), target, reply))}
          />
        </>
      )}
      <ErrorText error={error} />
    </div>
  );
}
