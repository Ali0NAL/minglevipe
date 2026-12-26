import {
  formatEventTime,
  fromWallTime,
  MAX_OPTIONS,
  type EventDraft,
  type Result,
} from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { DateField } from './date-field';
import { Button, Checkbox, Choice, Field, TextButton } from './controls';
import { Group, Poster, SheetLine } from './poster';
import { Body, Display, ErrorText } from './text';

/** İlan yazdıkça dolar: başlık, gün ve boş yerler kâğıtta görünür. */
export function EventForm(props: {
  /** Başlık yazılana kadar kâğıtta duran ad */
  heading: string;
  back?: boolean;
  /** Şu an gelen kişi sayısı; yeni etkinlikte yalnızca düzenleyen */
  going: number;
  initial: EventDraft;
  submitLabel: string;
  /** Yeni: gün ya da oylama seçilir. Düzenlemede oylama sürüyorsa gün sorulmaz. */
  timing: 'choose' | 'date' | 'none';
  onSubmit: (draft: EventDraft) => Promise<Result<unknown>>;
}) {
  const [draft, setDraft] = useState(props.initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const set = (change: Partial<EventDraft>) => setDraft((old) => ({ ...old, ...change }));

  async function submit() {
    setError(null);
    setBusy(true);
    const result = await props.onSubmit(draft);
    setBusy(false);
    if (!result.ok) setError(result.error);
  }

  const startsAt = draft.mode === 'fixed' ? fromWallTime(draft.startsAt, draft.timeZone) : null;
  const polling = draft.mode === 'poll' || props.timing === 'none';
  const when = startsAt ? formatEventTime(startsAt, draft.timeZone) : null;
  const line = [polling ? t('poll.badge') : when, draft.area.trim()].filter(Boolean).join('\n');
  const capacity = Number(draft.capacity) || 0;
  const free = capacity >= 2 && !polling ? Math.max(0, capacity - props.going) : null;

  return (
    <Poster
      back={props.back}
      title={draft.title.trim() || props.heading}
      free={free}
      stripText={when ?? undefined}
      sheet={line !== '' && <SheetLine>{line}</SheetLine>}
      edge={
        free !== null && (
          <Display size={44}>
            {free > 0 ? t('places.left', { count: free }) : t('places.full')}
          </Display>
        )
      }
    >
      <Group gap={22}>
        <Field
          label={t('event.title')}
          placeholder={t('event.titleHint')}
          value={draft.title}
          onChangeText={(title) => set({ title })}
          maxLength={60}
        />
        {props.timing === 'choose' && (
          <Choice
            label={t('event.when')}
            value={draft.mode}
            options={{ fixed: t('event.whenFixed'), poll: t('event.whenPoll') }}
            onChange={(mode) => set({ mode })}
          />
        )}
        {draft.mode === 'poll' ? (
          <PollFields draft={draft} set={set} />
        ) : (
          props.timing !== 'none' && (
            <DateField
              label={t('event.startsAt')}
              value={draft.startsAt}
              onChange={(startsAt) => set({ startsAt })}
            />
          )
        )}
        <Field
          label={t('event.area')}
          hint={t('event.areaHint')}
          value={draft.area}
          onChangeText={(area) => set({ area })}
          maxLength={80}
        />
        <Field
          label={t('event.address')}
          hint={t('event.addressHint')}
          value={draft.address}
          onChangeText={(address) => set({ address })}
          maxLength={200}
        />
        {draft.address.trim() !== '' && (
          <Checkbox
            label={t('event.addressApproval')}
            checked={draft.addressApproval}
            onChange={(addressApproval) => set({ addressApproval })}
          />
        )}
        <Field
          label={t('event.capacity')}
          hint={t('event.capacityHint')}
          value={draft.capacity}
          onChangeText={(capacity) => set({ capacity })}
          keyboardType="number-pad"
          maxLength={4}
        />
        <Choice
          label={t('event.visibility')}
          value={draft.visibility}
          options={{
            link: t('event.visibility.link'),
            friends: t('event.visibility.friends'),
          }}
          onChange={(visibility) => set({ visibility })}
        />
        <Field
          label={t('event.description')}
          value={draft.description}
          onChangeText={(description) => set({ description })}
          maxLength={500}
          multiline
        />
        <ErrorText>{error && t(error)}</ErrorText>
        <Button label={props.submitLabel} onPress={() => void submit()} disabled={busy} />
      </Group>
    </Poster>
  );
}

function PollFields(props: { draft: EventDraft; set: (change: Partial<EventDraft>) => void }) {
  const { options, closesAt } = props.draft;
  return (
    <>
      {options.map((option, i) => (
        <DateField
          key={i}
          label={t('poll.option', { number: i + 1 })}
          value={option}
          onChange={(value) => props.set({ options: options.map((o, j) => (j === i ? value : o)) })}
        />
      ))}
      {options.length > 2 && (
        <TextButton
          faint
          label={t('poll.removeOption', { number: options.length })}
          onPress={() => props.set({ options: options.slice(0, -1) })}
        />
      )}
      {options.length < MAX_OPTIONS && (
        <TextButton
          icon="create"
          label={t('poll.addOption')}
          onPress={() => props.set({ options: [...options, ''] })}
        />
      )}
      <DateField
        label={t('poll.closesAt')}
        value={closesAt}
        onChange={(value) => props.set({ closesAt: value })}
      />
      <Body small muted>
        {t('poll.closesAtHint')}
      </Body>
    </>
  );
}
