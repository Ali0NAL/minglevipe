import { icons, type IconName } from '@minglevipe/tokens';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  // Kutu, simgenin web önizlemesinde kâğıt zeminin altında kalmasını önler.
  return (
    <View>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={icons[name]} fill={color} fillRule="evenodd" />
      </Svg>
    </View>
  );
}
