'use client';

import { createEvent, updateEvent } from '@minglevipe/api';
import {
  deviceTimeZone,
  draftFromEvent,
  emptyDraft,
  formatEventTime,
  fromWallTime,
  MAX_OPTIONS,
  parseEventDraft,
  parseEventEdit,
  type EventDraft,
  type EventView,
  type Result,
} from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type FormEvent, type ReactNode } from 'react';
import { browserClient } from '@/lib/supabase-browser';
import { ErrorText } from './dialog';
import { Icon } from './icon';
import { Mark } from './mark';
import { Poster } from './poster';

export function EventForm({ event }: { event?: EventView }) {
  const [draft, setDraft] = useState<EventDraft>(() =>
    event ? draftFromEvent(event) : emptyDraft('UTC'),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  const set = (change: Partial<EventDraft>) => setDraft((old) => ({ ...old, ...change }));

  async function save(current: EventView): Promise<Result<unknown>> {
    const parsed = parseEventEdit(current, draft);
    return parsed.ok ? updateEvent(browserClient(), current.id, parsed.data) : parsed;
  }

  async function create(): Promise<Result<string>> {
    // Yeni etkinlik kullanıcının saat diliminde açılır; sunucu bunu bilemez, burada okunur.
    const parsed = parseEventDraft({ ...draft, timeZone: deviceTimeZone() });
    return parsed.ok ? createEvent(browserClient(), parsed.data) : parsed;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = event ? await save(event) : await create();
    if (result.ok) {
      window.location.assign(`/etkinlik/${event?.id ?? result.data}`);
      return;
    }
    setBusy(false);
    setError(result.error);
  }

  // İlan yazdıkça dolar: başlık, gün ve boş yerler kâğıtta görünür.
  const timeZone = event?.timeZone ?? 'UTC';
  const startsAt = draft.mode === 'fixed' ? fromWallTime(draft.startsAt, timeZone) : null;
  const when = startsAt ? formatEventTime(startsAt, timeZone) : null;
  const capacity = Number(draft.capacity) || 0;
  const free = capacity >= 2 ? Math.max(0, capacity - (event?.counts.going ?? 1)) : null;

  return (
    <Poster
      nav="plans"
      title={draft.title.trim() || t(event ? 'event.edit' : 'event.new')}
      free={event?.poll ? null : free}
      stripText={when ?? undefined}
      sheet={
        (when || draft.area.trim() || draft.mode === 'poll') && (
          <p className="sheet-when">
            {when ?? (draft.mode === 'poll' ? t('poll.badge') : null)}
            {when || draft.mode === 'poll' ? <br /> : null}
            {draft.area}
          </p>
        )
      }
      edge={
        free !== null && (
          <p className="display">
            {free > 0 ? t('places.left', { count: free }) : t('places.full')}
          </p>
        )
      }
    >
      <form onSubmit={submit} noValidate>
        <Field label={t('event.title')}>
          <input
            maxLength={60}
            placeholder={t('event.titleHint')}
            value={draft.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>
        {!event && (
          <Choice
            legend={t('event.when')}
            value={draft.mode}
            options={{ fixed: t('event.whenFixed'), poll: t('event.whenPoll') }}
            onChange={(mode) => set({ mode })}
          />
        )}
        {draft.mode === 'poll' ? (
          <PollFields draft={draft} set={set} />
        ) : (
          event?.status !== 'polling' && (
            <Field label={t('event.startsAt')}>
              <input
                type="datetime-local"
                value={draft.startsAt}
                onChange={(e) => set({ startsAt: e.target.value })}
              />
            </Field>
          )
        )}
        <Field label={t('event.area')} hint={t('event.areaHint')}>
          <input
            maxLength={80}
            value={draft.area}
            onChange={(e) => set({ area: e.target.value })}
          />
        </Field>
        <Field label={t('event.address')} hint={t('event.addressHint')}>
          <input
            maxLength={200}
            value={draft.address}
            onChange={(e) => set({ address: e.target.value })}
          />
        </Field>
        {draft.address.trim() !== '' && (
          <label className="check">
            <input
              type="checkbox"
              checked={draft.addressApproval}
              onChange={(e) => set({ addressApproval: e.target.checked })}
            />
            <Mark />
            {t('event.addressApproval')}
          </label>
        )}
        <Field label={t('event.capacity')} hint={t('event.capacityHint')}>
          <input
            inputMode="numeric"
            maxLength={4}
            value={draft.capacity}
            onChange={(e) => set({ capacity: e.target.value })}
          />
        </Field>
        <Choice
          legend={t('event.visibility')}
          value={draft.visibility}
          options={{
            link: t('event.visibility.link'),
            friends: t('event.visibility.friends'),
          }}
          onChange={(visibility) => set({ visibility })}
        />
        <Field label={t('event.description')}>
          <textarea
            rows={4}
            maxLength={500}
            value={draft.description}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
        <ErrorText error={error} />
        <button className="button" disabled={busy} data-busy={busy}>
          {t(event ? 'common.save' : 'event.create')}
        </button>
      </form>
    </Poster>
  );
}

/** İpucu etiketin içindedir; ekran okuyucu alanla birlikte okur. */
function Field(props: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      {props.children}
      {props.hint && <small>{props.hint}</small>}
    </label>
  );
}

function PollFields(props: { draft: EventDraft; set: (change: Partial<EventDraft>) => void }) {
  const { options, closesAt } = props.draft;
  const setOption = (i: number, value: string) =>
    props.set({ options: options.map((o, j) => (j === i ? value : o)) });
  return (
    <>
      {options.map((option, i) => (
        <div key={i} className="option-field">
          <Field label={t('poll.option', { number: i + 1 })}>
            <input
              type="datetime-local"
              value={option}
              onChange={(e) => setOption(i, e.target.value)}
            />
          </Field>
          {options.length > 2 && (
            <button
              type="button"
              className="icon-button"
              aria-label={t('poll.removeOption', { number: i + 1 })}
              onClick={() => props.set({ options: options.filter((_, j) => j !== i) })}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
      ))}
      {options.length < MAX_OPTIONS && (
        <button
          type="button"
          className="text-button"
          onClick={() => props.set({ options: [...options, ''] })}
        >
          <Icon name="create" />
          {t('poll.addOption')}
        </button>
      )}
      <Field label={t('poll.closesAt')} hint={t('poll.closesAtHint')}>
        <input
          type="datetime-local"
          value={closesAt}
          onChange={(e) => props.set({ closesAt: e.target.value })}
        />
      </Field>
    </>
  );
}

function Choice<T extends string>(props: {
  legend: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend>{props.legend}</legend>
      <div className="tabs">
        {(Object.keys(props.options) as T[]).map((value) => (
          <label key={value} className="tab">
            <input
              type="radio"
              name={props.legend}
              checked={props.value === value}
              onChange={() => props.onChange(value)}
            />
            <span>
              {props.value === value && <Icon name="check" size={18} />}
              {props.options[value]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
