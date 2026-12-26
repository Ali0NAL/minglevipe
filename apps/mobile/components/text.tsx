import { fontSize } from '@minglevipe/tokens';
import { Text, type TextProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { haptic } from '@/lib/haptics';
import { font, useTheme } from './theme';

/** Dar ve kalın başlık yazısı. Boşluklar, dar satırda ğ ve ç kuyruklarını kesilmekten korur. */
export function Display({
  size = fontSize.row,
  color,
  header,
  style,
  ...rest
}: TextProps & { size?: number; color?: string; header?: boolean }) {
  const theme = useTheme();
  return (
    <Text
      accessibilityRole={header ? 'header' : undefined}
      {...rest}
      style={[
        {
          fontFamily: font.display,
          fontSize: size,
          lineHeight: Math.round(size * 0.92),
          color: color ?? theme.text,
          paddingTop: Math.round(size * 0.08),
          paddingBottom: Math.round(size * 0.06),
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}

export const Subtitle = (props: TextProps) => <Display header size={fontSize.section} {...props} />;

export function Body({
  muted,
  bold,
  small,
  color,
  style,
  ...rest
}: TextProps & { muted?: boolean; bold?: boolean; small?: boolean; color?: string }) {
  const theme = useTheme();
  const size = small ? fontSize.small : fontSize.body;
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: bold ? font.bold : font.text,
          fontSize: size,
          lineHeight: Math.round(size * 1.42),
          color: color ?? (muted ? theme.textMuted : theme.text),
        },
        style,
      ]}
    />
  );
}

/** Hata, belirince bir kez sallanır. */
export function ErrorText({ children }: { children: string | null | undefined | false }) {
  const theme = useTheme();
  const x = useSharedValue(0);
  useEffect(() => {
    if (!children) return;
    haptic.error();
    const step = (to: number) => withTiming(to, { duration: 60 });
    x.value = withSequence(step(-6), step(6), step(-6), step(6), step(0));
  }, [children, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  if (!children) return null;
  return (
    <Animated.View style={style}>
      <Body bold accessibilityRole="alert" color={theme.danger}>
        {children}
      </Body>
    </Animated.View>
  );
}
