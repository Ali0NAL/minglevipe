import { t, type MessageKey } from '@minglevipe/i18n';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Button } from './controls';
import { Body, ErrorText } from './text';
import { useTheme } from './theme';

/** Veri okunurken, okunamazsa ya da eskiyse gösterilen durum. */
export function RemoteState(props: {
  data: unknown;
  error: MessageKey | null;
  reload: () => unknown;
}) {
  if (props.data !== null) {
    return props.error ? <Body bold>{t('common.offline')}</Body> : null;
  }
  if (props.error) {
    return (
      <View style={{ gap: 12 }}>
        <ErrorText>{t(props.error)}</ErrorText>
        <Button tone="second" label={t('common.retry')} onPress={() => void props.reload()} />
      </View>
    );
  }
  return <Skeleton />;
}

function Skeleton() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0.6);
  useEffect(() => {
    if (!reduced) opacity.value = withRepeat(withTiming(0.25, { duration: 1200 }), -1, true);
  }, [opacity, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View accessibilityLabel={t('common.loading')} accessible style={[{ gap: 14 }, style]}>
      {[110, 58, 58].map((height, i) => (
        <View key={i} style={{ height, backgroundColor: theme.secondary }} />
      ))}
    </Animated.View>
  );
}
