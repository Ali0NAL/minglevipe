import { t } from '@minglevipe/i18n';
import { Alert, Platform } from 'react-native';

export function confirm(message: string, action: string): Promise<boolean> {
  // React Native'in Alert'i tarayıcı önizlemesinde çalışmaz.
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message));
  return new Promise((resolve) => {
    Alert.alert(
      message,
      undefined,
      [
        { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: action, style: 'destructive', onPress: () => resolve(true) },
      ],
      { onDismiss: () => resolve(false) },
    );
  });
}
