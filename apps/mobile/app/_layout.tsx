import { SofiaSans_500Medium } from '@expo-google-fonts/sofia-sans/500Medium';
import { SofiaSans_700Bold } from '@expo-google-fonts/sofia-sans/700Bold';
import { SofiaSansExtraCondensed_800ExtraBold } from '@expo-google-fonts/sofia-sans-extra-condensed/800ExtraBold';
import { t } from '@minglevipe/i18n';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/controls';
import { Icon } from '@/components/icon';
import { Poster } from '@/components/poster';
import { Body } from '@/components/text';
import { useTheme } from '@/components/theme';
import { notificationRoute } from '@/lib/notification-route';
import { connectPush, onPushOpened } from '@/lib/push';
import { SessionProvider, useSession } from '@/lib/session';

export default function RootLayout() {
  // Yazı tipi okunamazsa uygulama sistem yazısıyla açılır.
  const [loaded, error] = useFonts({
    SofiaSansExtraCondensed_800ExtraBold,
    SofiaSans_500Medium,
    SofiaSans_700Bold,
  });
  if (!loaded && !error) return <Splash />;
  return (
    <SessionProvider>
      <Navigator />
    </SessionProvider>
  );
}

function Splash() {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={t('common.loading')}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.primary,
      }}
    >
      <Icon name="plans" size={72} color={theme.onPrimary} />
    </View>
  );
}

function Navigator() {
  const { state, reload } = useSession();
  const theme = useTheme();
  if (state.status === 'loading') return <Splash />;
  if (state.status === 'error') {
    return (
      <Poster title={t('page.errorTitle')}>
        <Body>{t('error.generic')}</Body>
        <Button label={t('common.retry')} onPress={reload} />
      </Poster>
    );
  }
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Protected guard={state.status === 'ready'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="etkinlik/[id]" />
          <Stack.Screen name="duzenle/[id]" />
          <Stack.Screen name="e/[token]" />
          <Stack.Screen name="sohbet/[id]" />
          <Stack.Screen name="bildirimler" />
          <Stack.Screen name="hesap-sil" />
        </Stack.Protected>
        <Stack.Protected guard={state.status === 'noProfile'}>
          <Stack.Screen name="profil-olustur" />
        </Stack.Protected>
        <Stack.Protected guard={state.status === 'signedOut'}>
          <Stack.Screen name="karsilama" />
          <Stack.Screen name="giris" />
        </Stack.Protected>
      </Stack>
      {state.status === 'ready' && <PushLink />}
    </>
  );
}

/** İzin verilmişse cihazı hesaba bağlar ve dokunulan bildirimin ekranını açar. */
function PushLink() {
  const router = useRouter();
  useEffect(() => {
    void connectPush(false);
    return onPushOpened((target) => {
      const route = notificationRoute(target);
      if (route) router.push(route);
    });
  }, [router]);
  return null;
}
