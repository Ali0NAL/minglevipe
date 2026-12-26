'use client';

import { blockUser, removeParticipant, report, setAddressApproval } from '@minglevipe/api';
import type { EventView, Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { browserClient } from '@/lib/supabase-browser';
import { ConfirmButton, Dialog, ErrorText } from './dialog';
import { Icon } from './icon';
import { ReportDialog } from './report';

type Participant = EventView['participants'][number];

export function Participants({ event, userId }: { event: EventView; userId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<MessageKey | null>(null);
  const [person, setPerson] = useState<Participant | null>(null);
  const [reporting, setReporting] = useState<Participant | null>(null);
  const canApprove = event.isHost && event.hasAddress && event.addressApproval;

  function approve(id: string, approved: boolean) {
    startTransition(async () => {
      const result = await setAddressApproval(browserClient(), id, approved);
      setError(result.ok ? null : result.error);
      router.refresh();
    });
  }

  async function act(action: Promise<Result<unknown>>) {
    const result = await action;
    if (result.ok) {
      setPerson(null);
      router.refresh();
    }
    return result;
  }

  if (event.participants.length === 0) return null;
  return (
    <section>
      <h2>{t('event.participants')}</h2>
      <ul className="rows">
        {event.participants.map((p) => {
          const isMe = p.userId === userId;
          const badge = p.isHost ? 'event.hostBadge' : p.isGuest ? 'event.guestBadge' : null;
          const hasActions = !isMe && (event.isHost || p.userId !== null);
          return (
            <li key={p.id}>
              <div>
                <strong>{p.name}</strong>
                <br />
                <small>
                  {t(`status.${p.status}`)}
                  {badge && `, ${t(badge)}`}
                </small>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {canApprove && !p.isHost && p.status === 'going' && (
                  <button
                    className={p.addressApproved ? 'button second small' : 'button small'}
                    disabled={pending}
                    onClick={() => approve(p.id, !p.addressApproved)}
                  >
                    {t(p.addressApproved ? 'event.unapproveAddress' : 'event.approveAddress')}
                  </button>
                )}
                {hasActions && (
                  <button
                    className="icon-button"
                    aria-label={t('participants.actions', { name: p.name })}
                    onClick={() => setPerson(p)}
                  >
                    <Icon name="more" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <ErrorText error={error} />
      {person && (
        <Dialog title={person.name} onClose={() => setPerson(null)}>
          {event.isHost && (
            <ConfirmButton
              className="text-button"
              label={t('participants.remove')}
              question={t('participants.removeConfirm', { name: person.name })}
              confirmLabel={t('participants.remove')}
              danger
              onConfirm={() => act(removeParticipant(browserClient(), person.id))}
            />
          )}
          {person.userId && (
            <>
              <button
                className="text-button"
                onClick={() => {
                  setReporting(person);
                  setPerson(null);
                }}
              >
                {t('report.user', { name: person.name })}
              </button>
              <ConfirmButton
                className="text-button danger"
                label={t('block.action', { name: person.name })}
                question={t('block.confirm', { name: person.name })}
                confirmLabel={t('block.confirmAction')}
                danger
                onConfirm={() => act(blockUser(browserClient(), person.userId!))}
              />
            </>
          )}
        </Dialog>
      )}
      {reporting?.userId && (
        <ReportDialog
          title={t('report.user', { name: reporting.name })}
          onClose={() => setReporting(null)}
          onSend={(reason, note) =>
            report(browserClient(), { type: 'user', id: reporting.userId! }, reason, note)
          }
        />
      )}
    </section>
  );
}
