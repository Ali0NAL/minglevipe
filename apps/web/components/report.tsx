'use client';

import { report } from '@minglevipe/api';
import {
  REPORT_REASONS,
  type ReportReason,
  type ReportTarget,
  type Result,
} from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type FormEvent } from 'react';
import { browserClient } from '@/lib/supabase-browser';
import { Dialog, ErrorText } from './dialog';
import { Mark } from './mark';

type Send = (reason: ReportReason, note: string) => Promise<Result<unknown>>;

export function ReportButton({ label, onSend }: { label: string; onSend: Send }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="faint-button" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && <ReportDialog title={label} onSend={onSend} onClose={() => setOpen(false)} />}
    </>
  );
}

export function MemberReportButton(props: { label: string; type: ReportTarget; id: string }) {
  const target = { type: props.type, id: props.id };
  return (
    <ReportButton
      label={props.label}
      onSend={(reason, note) => report(browserClient(), target, reason, note)}
    />
  );
}

export function ReportDialog(props: { title: string; onSend: Send; onClose: () => void }) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!reason) return;
    setBusy(true);
    const result = await props.onSend(reason, note);
    setBusy(false);
    setError(result.ok ? null : result.error);
    setSent(result.ok);
  }

  return (
    <Dialog title={props.title} onClose={props.onClose}>
      {sent ? (
        <>
          <p role="status">{t('report.sent')}</p>
          <button className="button" onClick={props.onClose}>
            {t('common.close')}
          </button>
        </>
      ) : (
        <form onSubmit={submit}>
          <fieldset>
            <legend>{t('report.reason')}</legend>
            {REPORT_REASONS.map((value) => (
              <label key={value} className="check">
                <input
                  type="radio"
                  name="reason"
                  checked={reason === value}
                  onChange={() => setReason(value)}
                />
                <Mark />
                {t(`report.reason.${value}`)}
              </label>
            ))}
          </fieldset>
          {reason === 'danger' && <p>{t('report.emergency')}</p>}
          <label className="field">
            <span>{t('report.note')}</span>
            <textarea
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <ErrorText error={error} />
          <button className="button" disabled={busy || !reason} data-busy={busy || !reason}>
            {t('report.send')}
          </button>
        </form>
      )}
    </Dialog>
  );
}
