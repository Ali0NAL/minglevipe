'use client';

import type { Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icon';

/** Tarayıcının kendi penceresi: odağı içeride tutar, Esc ile kapanır. */
export function Dialog(props: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        props.onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && props.onClose()}
    >
      <div className="stack">
        <div className="dialog-head">
          <h2 id={titleId}>{props.title}</h2>
          <button className="icon-button" aria-label={t('common.close')} onClick={props.onClose}>
            <Icon name="close" />
          </button>
        </div>
        {props.children}
      </div>
    </dialog>
  );
}

/** Geri dönüşü zor işlerden önce soran düğme. */
export function ConfirmButton(props: {
  label: string;
  question: string;
  confirmLabel: string;
  className: string;
  danger?: boolean;
  onConfirm: () => Promise<Result<unknown>>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function run() {
    setBusy(true);
    const result = await props.onConfirm();
    setBusy(false);
    setError(result.ok ? null : result.error);
    if (result.ok) setOpen(false);
  }

  return (
    <>
      <button type="button" className={props.className} onClick={() => setOpen(true)}>
        {props.label}
      </button>
      {open && (
        <Dialog title={props.confirmLabel} onClose={() => setOpen(false)}>
          <p>{props.question}</p>
          <ErrorText error={error} />
          <button
            className={props.danger ? 'button danger' : 'button'}
            disabled={busy}
            data-busy={busy}
            onClick={run}
          >
            {props.confirmLabel}
          </button>
          <button className="button second" onClick={() => setOpen(false)}>
            {t('common.cancel')}
          </button>
        </Dialog>
      )}
    </>
  );
}

export function ErrorText({ error, id }: { error: MessageKey | null; id?: string }) {
  return (
    <p className="error" role="alert" id={id}>
      {error && t(error)}
    </p>
  );
}
