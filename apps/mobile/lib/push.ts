import { registerDevice, unregisterDevice } from '@minglevipe/api';
import { notificationTargetSchema, type NotificationTarget } from '@minglevipe/core';
import { light } from '@minglevipe/tokens';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from './supabase';

// Gerçek telefon ve EAS proje numarası gerekir; ikisi yoksa uygulama bildirimsiz çalışır.
const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas
  ?.projectId;
const supported = Platform.OS !== 'web' && Device.isDevice && projectId !== undefined;

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: () =>
      Promise.resolve({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
  });
}

export type PushState = 'unsupported' | 'ask' | 'denied' | 'on';

export async function pushState(): Promise<PushState> {
  if (!supported) return 'unsupported';
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  return granted ? 'on' : canAskAgain ? 'ask' : 'denied';
}

const deviceToken = async () => (await Notifications.getExpoPushTokenAsync({ projectId })).data;

/** İzin varsa cihazı hesaba bağlar; izin penceresi yalnızca ask ile açılır. */
export async function connectPush(ask: boolean): Promise<PushState> {
  let state = await pushState();
  try {
    if (state === 'ask' && ask) {
      if (Platform.OS === 'android') {
        // Android 13 ve sonrası, kanal açılmadan izin sormaz.
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Minglevipe',
          importance: Notifications.AndroidImportance.DEFAULT,
          lightColor: light.primary,
        });
      }
      await Notifications.requestPermissionsAsync();
      state = await pushState();
    }
    if (state === 'on') await registerDevice(supabase, await deviceToken());
  } catch {
    // Bağlantı yoksa bir sonraki açılışta yeniden denenir.
  }
  return state;
}

/** Çıkış yapan kişinin bildirimleri bu telefona gelmesin. */
export async function signOut(): Promise<void> {
  try {
    if ((await pushState()) === 'on') await unregisterDevice(supabase, await deviceToken());
  } catch {
    // Çıkış, bağlantı olmasa da yapılır.
  }
  await supabase.auth.signOut({ scope: 'local' });
}

/** Dokunulan bildirimin açacağı ekran; uygulama kapalıyken dokunulan da buradan gelir. */
export function onPushOpened(open: (target: NotificationTarget) => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const handle = (response: Notifications.NotificationResponse) => {
    const target = notificationTargetSchema.safeParse(response.notification.request.content.data);
    if (target.success) open(target.data);
  };
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    handle(last);
    Notifications.clearLastNotificationResponse();
  }
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
