import type { DateFieldProps } from './date-field';
import { font, useTheme } from './theme';

/** Yalnızca geliştirme sırasındaki tarayıcı önizlemesi için. */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const theme = useTheme();
  return (
    <label
      style={{ display: 'grid', gap: 6, fontFamily: font.bold, fontSize: 17, color: theme.text }}
    >
      {label}
      <input
        type="datetime-local"
        value={value}
        style={{
          font: 'inherit',
          padding: 14,
          border: 0,
          color: theme.text,
          background: theme.surface,
          borderBottom: `2px solid ${theme.border}`,
        }}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
