import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const quiet = () => undefined;
const native = Platform.OS !== 'web';

/** Titreşim geri bildirimi; desteklemeyen cihazda sessizce atlanır. */
export const haptic = {
  press: () => void (native && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(quiet)),
  select: () => void (native && Haptics.selectionAsync().catch(quiet)),
  success: () =>
    void (
      native && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(quiet)
    ),
  error: () =>
    void (native && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(quiet)),
};
