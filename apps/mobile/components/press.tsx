import { pressScale, spring } from '@minglevipe/tokens';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Basınca küçülen her şeyin ortak dokunma tepkisi. */
export function Press({
  style,
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={() => {
        scale.value = withSpring(pressScale, spring.snappy);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, spring.snappy);
      }}
      style={[style, animated]}
    />
  );
}
