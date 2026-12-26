import type { EventView } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { TextButton } from './controls';
import { ReportSheet } from './report-sheet';

export function ReportEvent({ event }: { event: EventView }) {
  const [open, setOpen] = useState(false);
  if (event.isHost) return null;
  return (
    <View>
      <TextButton faint label={t('report.event')} onPress={() => setOpen(true)} />
      {open && (
        <ReportSheet
          title={t('report.event')}
          target={{ type: 'event', id: event.id }}
          onClose={() => setOpen(false)}
        />
      )}
    </View>
  );
}
