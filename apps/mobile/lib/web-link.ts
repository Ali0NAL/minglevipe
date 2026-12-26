import { Linking } from 'react-native';

const webUrl = process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000';

/** Gizlilik ve koşullar tek yerde, web'de durur. */
export const openWeb = (path: '/gizlilik' | '/kosullar') =>
  void Linking.openURL(webUrl + path).catch(() => undefined);
