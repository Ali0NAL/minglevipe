import { tornSide } from '@minglevipe/tokens';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const CUTS = {
  /** Alt kenar sola doğru yükselir */
  left: 'M0 0H100V100L0 95Z',
  /** Alt kenar sağa doğru yükselir */
  right: 'M0 0H100V94L0 100Z',
} as const;

/** Bir düğmenin ya da kutunun arkasındaki, alt kenarı makasla kesilmiş kâğıt. */
export function Paper({ color, cut = 'left' }: { color: string; cut?: keyof typeof CUTS }) {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <Path d={CUTS[cut]} fill={color} />
    </Svg>
  );
}

/** Koparılmış koçanın yırtık sol kenarı; kutunun dışına taşar. */
export function TornSide({ color }: { color: string }) {
  return (
    <Svg
      style={{ position: 'absolute', left: -9, top: 0, bottom: 0 }}
      width={10}
      height="100%"
      viewBox="0 0 10 100"
      preserveAspectRatio="none"
    >
      <Path d={tornSide(100)} fill={color} />
    </Svg>
  );
}
