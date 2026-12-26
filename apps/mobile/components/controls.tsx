import { brandIcons, fontSize, space, type IconName } from '@minglevipe/tokens';
import { TextInput, View, type TextInputProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { haptic } from '@/lib/haptics';
import { Icon } from './icon';
import { Paper } from './paper';
import { Press } from './press';
import { Body, Display } from './text';
import { font, useTheme } from './theme';

export function Button(props: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** second: açık kâğıt, sheet: mavi ilanın üstünde beyaz */
  tone?: 'first' | 'second' | 'sheet' | 'danger';
  icon?: IconName;
  small?: boolean;
  size?: number;
  selected?: boolean;
  accessibilityLabel?: string;
}) {
  const theme = useTheme();
  const { tone = 'first', small } = props;
  const colors: Record<typeof tone, [paper: string, ink: string]> = {
    first: [theme.primary, theme.onPrimary],
    second: [theme.secondary, theme.onSecondary],
    sheet: [theme.onPrimary, theme.primary],
    danger: [theme.danger, theme.surface],
  };
  const [paper, ink] = colors[tone];
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityState={{ disabled: props.disabled, selected: props.selected }}
      disabled={props.disabled}
      onPress={() => {
        haptic.press();
        props.onPress();
      }}
      style={{
        minHeight: small ? 48 : 60,
        paddingHorizontal: small ? 14 : 12,
        paddingBottom: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: props.disabled ? 0.65 : 1,
      }}
    >
      <Paper color={paper} cut={tone === 'second' ? 'right' : 'left'} />
      {props.icon && <Icon name={props.icon} size={small ? 18 : 22} color={ink} />}
      <Display
        size={props.size ?? (small ? 22 : 28)}
        color={ink}
        maxFontSizeMultiplier={1.4}
        style={{ textAlign: 'center', flexShrink: 1 }}
      >
        {props.label}
      </Display>
    </Press>
  );
}

/** Google gibi bir hesapla giriş; işaret ve beyaz zemin marka kurallarına göredir. */
export function ProviderButton(props: {
  provider: keyof typeof brandIcons;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onPress={() => {
        haptic.press();
        props.onPress();
      }}
      style={{
        minHeight: 60,
        paddingBottom: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        opacity: props.disabled ? 0.65 : 1,
      }}
    >
      <Paper color="#FFFFFF" cut="right" />
      {/* Kutu, işaretin web önizlemesinde kâğıdın altında kalmasını önler. */}
      <View>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          {brandIcons[props.provider].map(({ d, color }) => (
            <Path key={d} d={d} fill={color} fillRule="evenodd" />
          ))}
        </Svg>
      </View>
      <Display size={28} color="#1F1F1F" maxFontSizeMultiplier={1.4}>
        {props.label}
      </Display>
    </Press>
  );
}

/** Kâğıtsız, yalnızca yazı olan eylem */
export function TextButton(props: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  danger?: boolean;
  disabled?: boolean;
  /** En sönük eylem: şikâyet gibi */
  faint?: boolean;
  role?: 'button' | 'link';
}) {
  const theme = useTheme();
  const color = props.danger ? theme.danger : props.faint ? theme.textMuted : theme.link;
  return (
    <Press
      accessibilityRole={props.role ?? 'button'}
      accessibilityLabel={props.label}
      disabled={props.disabled}
      onPress={props.onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 10,
        minHeight: 48,
      }}
    >
      {props.icon && <Icon name={props.icon} color={color} />}
      {props.faint ? (
        <Body small color={color} style={{ textDecorationLine: 'underline' }}>
          {props.label}
        </Body>
      ) : (
        <Display size={26} color={color} style={{ flexShrink: 1 }}>
          {props.label}
        </Display>
      )}
    </Press>
  );
}

export function IconButton(props: {
  icon: IconName;
  label: string;
  color?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={props.icon} color={props.color ?? theme.text} />
    </Press>
  );
}

export function Field({
  label,
  hint,
  onPaper,
  style,
  ...input
}: TextInputProps & {
  label: string;
  hint?: string;
  /** Beyaz kâğıt üzerindeki alan duvar rengini alır */
  onPaper?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Body bold>{label}</Body>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={theme.textMuted}
        selectionColor={theme.link}
        style={[
          {
            color: theme.text,
            backgroundColor: onPaper ? theme.background : theme.surface,
            borderBottomColor: theme.border,
            borderBottomWidth: 2,
            minHeight: 54,
            paddingHorizontal: space.md,
            paddingVertical: 12,
            fontFamily: font.text,
            fontSize: 18,
          },
          input.multiline && { minHeight: 110, textAlignVertical: 'top' },
          style,
        ]}
        {...input}
      />
      {hint && (
        <Body small muted>
          {hint}
        </Body>
      )}
    </View>
  );
}

/** Tek seçimli, yan yana kâğıtlar */
export function Choice<T extends string>(props: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <View role="radiogroup" aria-label={props.label} style={{ gap: 6 }}>
      <Body bold>{props.label}</Body>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {(Object.keys(props.options) as T[]).map((value, i) => {
          const selected = props.value === value;
          const ink = selected ? theme.onPrimary : theme.onSecondary;
          return (
            <Press
              key={value}
              role="radio"
              aria-checked={selected}
              aria-label={props.options[value]}
              onPress={() => {
                haptic.select();
                props.onChange(value);
              }}
              style={{
                flex: 1,
                minHeight: 58,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: space.sm,
              }}
            >
              <Paper
                color={selected ? theme.primary : theme.secondary}
                cut={i % 2 ? 'right' : 'left'}
              />
              {selected && <Icon name="check" size={18} color={ink} />}
              <Display size={23} color={ink} style={{ textAlign: 'center', flexShrink: 1 }}>
                {props.options[value]}
              </Display>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

/** Kare kâğıt işaret */
export function Mark({ checked }: { checked: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: 28,
        height: 28,
        borderWidth: checked ? 0 : 2,
        borderColor: theme.border,
        backgroundColor: checked ? theme.primary : theme.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked && <Icon name="check" size={20} color={theme.onPrimary} />}
    </View>
  );
}

export function Checkbox(props: {
  label: string;
  checked: boolean;
  radio?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Press
      role={props.radio ? 'radio' : 'checkbox'}
      aria-checked={props.checked}
      aria-label={props.label}
      onPress={() => {
        haptic.select();
        props.onChange(!props.checked);
      }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
    >
      <Mark checked={props.checked} />
      <Body style={{ flexShrink: 1, fontSize: fontSize.body }}>{props.label}</Body>
    </Press>
  );
}
