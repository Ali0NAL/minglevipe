import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { t } from '@minglevipe/i18n';
import { formatEventTime, fromWallTime } from '@minglevipe/core';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Press } from './press';
import { Body } from './text';
import { useTheme } from './theme';

export type DateFieldProps = {
  label: string;
  /** Duvar saati: "2027-03-14T20:00", seçilmediyse boş */
  value: string;
  onChange: (value: string) => void;
};

const pad = (n: number) => String(n).padStart(2, '0');
const toWall = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Yarın, bir sonraki tam saat */
function suggestion(): Date {
  const d = new Date(Date.now() + 25 * 3_600_000);
  d.setMinutes(0, 0, 0);
  return d;
}

// iOS ve Android içindir; tarayıcı önizlemesi date-field.web.tsx kullanır.
export function DateField({ label, value, onChange }: DateFieldProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const current = value ? new Date(value) : suggestion();
  // Duvar saati olduğu gibi yazılır; saat dilimi çevrilmez.
  const iso = value ? fromWallTime(value, 'UTC') : null;
  const shown = iso ? formatEventTime(iso, 'UTC') : t('event.pickDate');

  function press() {
    if (Platform.OS !== 'android') {
      if (!value) onChange(toWall(current));
      setOpen((o) => !o);
      return;
    }
    // Android'de önce gün, sonra saat ayrı pencerelerde seçilir.
    DateTimePickerAndroid.open({
      mode: 'date',
      value: current,
      minimumDate: new Date(),
      onValueChange: (_event, day) => {
        const picked = new Date(day);
        picked.setHours(current.getHours(), current.getMinutes(), 0, 0);
        DateTimePickerAndroid.open({
          mode: 'time',
          is24Hour: true,
          value: picked,
          onValueChange: (_e, time) => {
            picked.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(toWall(picked));
          },
        });
      },
    });
  }

  return (
    <View style={{ gap: 6 }}>
      <Body bold>{label}</Body>
      <Press
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: shown }}
        onPress={press}
        style={{
          minHeight: 54,
          justifyContent: 'center',
          paddingHorizontal: 16,
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: 2,
        }}
      >
        <Body muted={!value}>{shown}</Body>
      </Press>
      {open && (
        <DateTimePicker
          mode="datetime"
          display="inline"
          locale="tr-TR"
          accentColor={theme.link}
          value={current}
          minimumDate={new Date()}
          onValueChange={(_event, date) => onChange(toWall(date))}
        />
      )}
    </View>
  );
}
