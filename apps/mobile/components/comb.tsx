import {
  COMB_WIDTH,
  EDGE_HEIGHT,
  hangingStrips,
  SIDE_STRIPS,
  spring,
  staggerDelay,
  STRIP_WIDTH,
  tornEdge,
  type HangingStrip,
} from '@minglevipe/tokens';
import { useEffect, useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path, Text as SvgText } from 'react-native-svg';
import { font, useTheme } from './theme';

const LENGTH = 172;

/** İlanın alt kenarı. Boş yer azalınca aradaki koçanlar kopar, artınca yenisi açılır. */
export function Comb(props: {
  free: number | null;
  text?: string;
  color?: string;
  /** Tanıtımda koçanlar açılarak gelir */
  drop?: boolean;
  children?: ReactNode;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const scale = width / COMB_WIDTH;
  const color = props.color ?? theme.primary;
  const free = props.free ?? 0;
  const [shown, setShown] = useState({ now: free, before: props.drop ? 0 : free });
  if (shown.now !== free) setShown({ now: free, before: shown.now });

  const side = free > 0 && free <= SIDE_STRIPS;
  return (
    <View>
      <View
        style={{ height: (free > 0 ? LENGTH + 4 : EDGE_HEIGHT) * scale, marginTop: -1 }}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Svg
          width={width}
          height={EDGE_HEIGHT * scale}
          viewBox={`0 0 ${COMB_WIDTH} ${EDGE_HEIGHT}`}
        >
          <Path d={tornEdge} fill={color} />
        </Svg>
        {hangingStrips(Math.max(free, shown.before), LENGTH).map((strip, i) => (
          <Strip
            key={strip.slot}
            strip={strip}
            scale={scale}
            color={color}
            text={props.text}
            state={i >= free ? 'torn' : i >= shown.before ? 'grown' : 'still'}
            delay={props.drop ? staggerDelay(i) : 0}
          />
        ))}
      </View>
      {props.children && (
        <View
          style={
            side
              ? { position: 'absolute', left: 22, top: 40 * scale, width: '52%' }
              : { paddingHorizontal: 22, paddingTop: 12 }
          }
        >
          {props.children}
        </View>
      )}
    </View>
  );
}

function Strip(props: {
  strip: HangingStrip;
  scale: number;
  color: string;
  text?: string;
  state: 'still' | 'torn' | 'grown';
  delay: number;
}) {
  const { strip, scale, state, delay } = props;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const fall = useSharedValue(0);
  const open = useSharedValue(state === 'grown' && !reduced ? 0.1 : 1);

  useEffect(() => {
    if (state === 'torn') {
      fall.value = reduced
        ? 1
        : withTiming(1, { duration: 620, easing: Easing.bezier(0.5, 0, 0.8, 0.4) });
    } else {
      fall.value = 0;
      if (state === 'grown') open.value = withDelay(delay, withSpring(1, spring.smooth));
    }
  }, [state, reduced, delay, fall, open]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - fall.value,
    transform: [
      { translateY: fall.value * LENGTH * 1.3 * scale },
      { rotate: `${fall.value * 14}deg` },
      { scaleY: open.value },
    ],
  }));

  const pad = 3; // Eğik kesilen kenar kutunun dışına taşabilir.
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', top: 0, left: (strip.x - pad) * scale, transformOrigin: 'top' },
        style,
      ]}
    >
      <Svg
        width={(STRIP_WIDTH + pad * 2) * scale}
        height={LENGTH * scale}
        viewBox={`${-pad} 0 ${STRIP_WIDTH + pad * 2} ${LENGTH}`}
      >
        <Path d={strip.path} fill={props.color} />
        {props.text && (
          <G transform={`translate(${STRIP_WIDTH / 2 - 6}, 18) rotate(90)`}>
            <SvgText fontFamily={font.display} fontSize={18} fill={theme.onPrimary}>
              {props.text}
            </SvgText>
          </G>
        )}
      </Svg>
    </Animated.View>
  );
}
