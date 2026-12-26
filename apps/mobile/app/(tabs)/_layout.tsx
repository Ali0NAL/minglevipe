import { t, type MessageKey } from '@minglevipe/i18n';
import { spring, type IconName } from '@minglevipe/tokens';
import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icon';
import { font, useTheme } from '@/components/theme';

const TABS: { name: string; title: MessageKey; icon: IconName }[] = [
  { name: 'index', title: 'nav.plans', icon: 'plans' },
  { name: 'yeni', title: 'nav.create', icon: 'create' },
  { name: 'arkadaslar', title: 'nav.friends', icon: 'friends' },
  { name: 'profil', title: 'nav.profile', icon: 'profile' },
];

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.link,
        tabBarInactiveTintColor: theme.text,
        // Varsayılan yükseklik ş, ğ gibi harflerin altını kesiyor
        tabBarLabelStyle: { fontFamily: font.bold, fontSize: 12, lineHeight: 17 },
        tabBarStyle: {
          height: 62 + insets.bottom,
          backgroundColor: theme.surface,
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarIcon: ({ focused, color }) => (
              <TabIcon name={tab.icon} color={String(color)} focused={focused} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

function TabIcon(props: { name: IconName; color: string; focused: boolean }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!props.focused) return;
    scale.value = 0.85;
    scale.value = withSpring(1, spring.snappy);
  }, [props.focused, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={style}>
      <Icon name={props.name} color={props.color} />
    </Animated.View>
  );
}
