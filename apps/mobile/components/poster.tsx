import { t } from '@minglevipe/i18n';
import { space, titleSize } from '@minglevipe/tokens';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Comb } from './comb';
import { IconButton } from './controls';
import { Icon } from './icon';
import { Display } from './text';
import { useTheme } from './theme';

/** Bütün ekranların kalıbı: mavi ilan kâğıdı ve içeriğin asıldığı duvar. */
export function Poster(props: {
  title: string;
  /** Sekme ekranlarında üstte duran küçük ad */
  name?: string;
  back?: boolean;
  /** Üst çubuğun sağındaki eylem */
  action?: ReactNode;
  /** Başlığın altında, kâğıdın üstünde */
  sheet?: ReactNode;
  off?: boolean;
  free?: number | null;
  stripText?: string;
  edge?: ReactNode;
  onRefresh?: () => unknown;
  refreshing?: boolean;
  children?: ReactNode;
}) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const paper = props.off ? theme.textMuted : theme.primary;
  const ink = props.off ? theme.background : theme.onPrimary;
  const scale = Math.min(width / 390, 1.5);
  const size = titleSize(props.title, 336, props.name ? 88 : 104) * scale;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style={props.off ? 'auto' : 'light'} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + space.xl }}
        refreshControl={
          props.onRefresh && Platform.OS !== 'web' ? (
            <RefreshControl
              refreshing={props.refreshing ?? false}
              onRefresh={() => void props.onRefresh?.()}
              tintColor={ink}
              progressViewOffset={insets.top}
            />
          ) : undefined
        }
      >
        {/* Aşağı çekince kâğıdın üstünde duvar görünmesin. */}
        <View
          style={{
            position: 'absolute',
            top: -600,
            left: 0,
            right: 0,
            height: 600,
            backgroundColor: paper,
          }}
        />
        <View
          style={{
            backgroundColor: paper,
            paddingTop: insets.top + 6,
            paddingHorizontal: 22,
            paddingBottom: 12,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 48,
              marginHorizontal: -12,
            }}
          >
            {props.back ? (
              <IconButton
                icon="back"
                label={t('common.back')}
                color={ink}
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 12 }}>
                <Icon name="plans" color={ink} size={22} />
                <Display size={26} color={ink}>
                  {props.name ?? t('app.name')}
                </Display>
              </View>
            )}
            {props.action}
          </View>
          <Display header size={size} color={ink} style={{ marginTop: 6, marginLeft: -2 }}>
            {props.title}
          </Display>
          {props.sheet}
        </View>
        <Comb free={props.free ?? null} text={props.stripText} color={paper}>
          {props.edge}
        </Comb>
        <View style={{ paddingHorizontal: 22, paddingTop: 22, gap: 36 }}>{props.children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Kâğıdın üstündeki gün ve yer satırı */
export function SheetLine({ children, off }: { children: ReactNode; off?: boolean }) {
  const theme = useTheme();
  return (
    <Display size={34} color={off ? theme.background : theme.onPrimary} style={{ marginTop: 8 }}>
      {children}
    </Display>
  );
}

export const Group = ({ children, gap = 12 }: { children: ReactNode; gap?: number }) => (
  <View style={{ gap }}>{children}</View>
);
