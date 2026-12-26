import { spring, voteStrips } from '@minglevipe/tokens';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from './theme';

/** Her oy bir kâğıt şeridi. Sayı yanında yazar; bu çizim ekran okuyucudan gizlidir. */
export function VoteStrips(props: { votes: number; width?: number; height?: number }) {
  const { votes, width = 100, height = 40 } = props;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const grow = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    grow.value = 0.7;
    grow.value = withSpring(1, spring.smooth);
  }, [votes, reduced, grow]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.value }] }));
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no">
      <Animated.View style={[{ transformOrigin: 'bottom' }, style]}>
        <Svg width={width} height={height + 1} viewBox={`-2 0 ${width} ${height + 1}`}>
          <Path d={voteStrips(votes, width - 4, height)} fill={theme.primary} />
        </Svg>
      </Animated.View>
    </View>
  );
}
