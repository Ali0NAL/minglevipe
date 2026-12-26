import { blockUser } from '@minglevipe/api';
import type { Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState, type ReactNode } from 'react';
import { confirm } from '@/lib/confirm';
import { supabase } from '@/lib/supabase';
import { BottomSheet } from './bottom-sheet';
import { TextButton } from './controls';
import { ReportSheet } from './report-sheet';
import { ErrorText } from './text';

/** Bir kişiyle ilgili eylemler: engelleme, şikâyet ve ekrana özgü olanlar. */
export function PersonSheet(props: {
  name: string;
  /** Misafirde boştur; misafir engellenemez */
  userId: string | null;
  onClose: () => void;
  onChanged: () => unknown;
  /** Ekrana özgü eylemler; run, sonucu bekler ve pencereyi kapatır */
  extra?: (run: (action: Promise<Result<unknown>>) => Promise<void>) => ReactNode;
}) {
  const { name, userId } = props;
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function run(action: Promise<Result<unknown>>) {
    const result = await action;
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    props.onClose();
    await props.onChanged();
  }

  async function block(id: string) {
    if (await confirm(t('block.confirm', { name }), t('block.confirmAction'))) {
      await run(blockUser(supabase, id));
    }
  }

  if (reporting && userId) {
    return (
      <ReportSheet
        title={t('report.user', { name })}
        target={{ type: 'user', id: userId }}
        onClose={props.onClose}
      />
    );
  }
  return (
    <BottomSheet title={name} onClose={props.onClose}>
      {props.extra?.(run)}
      {userId && (
        <>
          <TextButton label={t('report.user', { name })} onPress={() => setReporting(true)} />
          <TextButton
            danger
            label={t('block.action', { name })}
            onPress={() => void block(userId)}
          />
        </>
      )}
      <ErrorText>{error && t(error)}</ErrorText>
    </BottomSheet>
  );
}
