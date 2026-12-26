import { report } from '@minglevipe/api';
import { REPORT_REASONS, type ReportReason, type ReportTarget } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { supabase } from '@/lib/supabase';
import { BottomSheet } from './bottom-sheet';
import { Button, Checkbox, Field } from './controls';
import { Body, ErrorText } from './text';

export function ReportSheet(props: {
  title: string;
  target: { type: ReportTarget; id: string };
  onClose: () => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  async function send() {
    if (!reason) return;
    setBusy(true);
    const result = await report(supabase, props.target, reason, note);
    setBusy(false);
    setError(result.ok ? null : result.error);
    setSent(result.ok);
  }

  return (
    <BottomSheet title={props.title} onClose={props.onClose}>
      {sent ? (
        <>
          <Body accessibilityLiveRegion="polite">{t('report.sent')}</Body>
          <Button label={t('common.close')} onPress={props.onClose} />
        </>
      ) : (
        <>
          <View role="radiogroup" aria-label={t('report.reason')}>
            <Body bold>{t('report.reason')}</Body>
            {REPORT_REASONS.map((value) => (
              <Checkbox
                key={value}
                radio
                label={t(`report.reason.${value}`)}
                checked={reason === value}
                onChange={() => setReason(value)}
              />
            ))}
          </View>
          {reason === 'danger' && <Body>{t('report.emergency')}</Body>}
          <Field
            onPaper
            label={t('report.note')}
            value={note}
            onChangeText={setNote}
            maxLength={500}
            multiline
          />
          <ErrorText>{error && t(error)}</ErrorText>
          <Button label={t('report.send')} disabled={busy || !reason} onPress={() => void send()} />
        </>
      )}
    </BottomSheet>
  );
}
