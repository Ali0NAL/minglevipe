import { t } from '@minglevipe/i18n';
import { spring } from '@minglevipe/tokens';
import { useEffect, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './controls';
import { Display } from './text';
import { useTheme } from './theme';

export function BottomSheet(props: { title: string; onClose: () => void; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const y = useSharedValue(reduced ? 0 : 400);
  useEffect(() => {
    y.value = withSpring(0, spring.smooth);
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Modal transparent animationType="fade" onRequestClose={props.onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessible={false}
          onPress={props.onClose}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(18, 10, 30, 0.6)',
          }}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[{ backgroundColor: theme.surface, maxHeight: '88%' }, style]}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: 22,
              paddingRight: 8,
              paddingTop: 12,
            }}
          >
            <Display header size={32} style={{ flexShrink: 1 }}>
              {props.title}
            </Display>
            <IconButton icon="close" label={t('common.close')} onPress={props.onClose} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 22,
              paddingTop: 8,
              paddingBottom: insets.bottom + 24,
              gap: 14,
            }}
          >
            {props.children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
