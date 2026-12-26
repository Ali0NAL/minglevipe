'use client';

import { replyState, type EventView, type Reply, type Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { ErrorText } from '@/components/dialog';
import { PollVote } from '@/components/poll-vote';
import { ReplyButtons } from '@/components/reply-buttons';
import { ReportButton } from '@/components/report';
import { replyAsGuest, reportAsGuest, voteAsGuest } from './actions';

export function GuestReply({ event, token }: { event: EventView; token: string }) {
  const router = useRouter();
  const [name, setName] = useState(event.guestName ?? '');
  const [email, setEmail] = useState(event.guestEmail ?? '');
  const [emailSaved, setEmailSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<MessageKey | null>(null);

  const state = replyState(event);
  if (state === 'cancelled') return null;
  if (state === 'started') return <p>{t('event.started')}</p>;

  function run(action: () => Promise<Result<null>>, done?: () => void) {
    startTransition(async () => {
      const result = await action();
      setError(result.ok ? null : result.error);
      if (result.ok) done?.();
      router.refresh();
    });
  }

  const votes = event.poll?.options.filter((o) => o.mine).map((o) => o.id) ?? [];
  const answered = event.myStatus !== null || votes.length > 0;

  function saveEmail(e: FormEvent) {
    e.preventDefault();
    // Aynı cevap yeni e-postayla bir kez daha yazılır; sıra ve oylar değişmez.
    const reply: Reply | null = event.myStatus === 'waitlisted' ? 'going' : event.myStatus;
    run(
      () =>
        event.poll || !reply
          ? voteAsGuest(token, name, email, votes)
          : replyAsGuest(token, name, email, reply),
      () => setEmailSaved(true),
    );
  }

  return (
    <section>
      {!event.poll?.closedAt && (
        <label className="field">
          <span>{t('reply.name')}</span>
          <input
            autoComplete="name"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {!answered && <small>{t('reply.noAccount')}</small>}
        </label>
      )}
      {event.poll ? (
        <PollVote
          event={event}
          poll={event.poll}
          busy={pending}
          onVote={(ids) => run(() => voteAsGuest(token, name, email, ids))}
        />
      ) : (
        <ReplyButtons
          event={event}
          busy={pending}
          onReply={(reply) => run(() => replyAsGuest(token, name, email, reply))}
        />
      )}
      <ErrorText error={error} />
      {answered && !event.poll?.closedAt && (
        <form onSubmit={saveEmail} noValidate style={{ gap: 3, marginTop: 18 }}>
          <label className="field">
            <span>{t('reply.email')}</span>
            <small>{t('reply.emailHint')}</small>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailSaved(false);
              }}
            />
          </label>
          <button className="button second" disabled={pending} data-busy={pending}>
            {t('common.save')}
          </button>
          <p role="status">{emailSaved && t('reply.saved')}</p>
        </form>
      )}
    </section>
  );
}

export function GuestReport({ token }: { token: string }) {
  return (
    <ReportButton
      label={t('report.event')}
      onSend={(reason, note) => reportAsGuest(token, reason, note)}
    />
  );
}
