import { markNotificationsRead, myNotifications } from '@minglevipe/api';
import {
  deviceTimeZone,
  formatEventTime,
  notificationText,
  type Notification,
} from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { Poster } from '@/components/poster';
import { Press } from '@/components/press';
import { PushSetting } from '@/components/push-setting';
import { RemoteState } from '@/components/remote-state';
import { Body, Display } from '@/components/text';
import { useTheme } from '@/components/theme';
import { notificationRoute } from '@/lib/notification-route';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function NotificationsScreen() {
  const theme = useTheme();
  const list = useRemote(useCallback(() => myNotifications(supabase), []));
  const hasUnread = list.data?.some((n) => !n.read) ?? false;
  useEffect(() => {
    // Listedeki işaretler bu açılışta görünür kalır, sayaç sıfırlanır.
    if (hasUnread) void markNotificationsRead(supabase);
  }, [hasUnread]);
  const empty = list.data?.length === 0;

  return (
    <Poster
      back
      title={t('notifications.title')}
      refreshing={list.refreshing}
      onRefresh={list.refresh}
      sheet={
        empty && (
          <Body color={theme.onPrimary} style={{ marginTop: 8 }}>
            {`${t('notifications.empty')} ${t('notifications.emptyIntro')}`}
          </Body>
        )
      }
    >
      <PushSetting />
      <RemoteState {...list} />
      {!empty && list.data && (
        <View>
          {list.data.map((item, i) => (
            <Row key={item.id} item={item} first={i === 0} />
          ))}
        </View>
      )}
    </Poster>
  );
}

function Row({ item, first }: { item: Notification; first: boolean }) {
  const theme = useTheme();
  const router = useRouter();
  const { title, body } = notificationText(item);
  const route = notificationRoute(item);
  const when = formatEventTime(item.createdAt, deviceTimeZone());
  return (
    <Press
      accessibilityRole={route ? 'link' : 'text'}
      accessibilityLabel={`${title}. ${body} ${when}`}
      disabled={!route}
      onPress={() => route && router.push(route)}
      style={{
        flexDirection: 'row',
        gap: 14,
        paddingVertical: 14,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: theme.border,
      }}
    >
      {/* Okunmamış bildirimin yanında koparılmamış bir koçan durur. */}
      <View style={{ width: 8, backgroundColor: item.read ? 'transparent' : theme.primary }} />
      <View style={{ flex: 1 }}>
        <Display size={26}>{title}</Display>
        <Body>{body}</Body>
        <Body small muted>
          {when}
        </Body>
      </View>
    </Press>
  );
}
