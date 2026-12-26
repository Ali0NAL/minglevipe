import { dark, light, type Theme } from '@minglevipe/tokens';
import { useColorScheme } from 'react-native';

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** app/_layout.tsx içinde yüklenen yazı tipleri. Kalınlık, dosya adıyla seçilir. */
export const font = {
  display: 'SofiaSansExtraCondensed_800ExtraBold',
  text: 'SofiaSans_500Medium',
  bold: 'SofiaSans_700Bold',
} as const;
