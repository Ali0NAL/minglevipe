import { t, type MessageKey } from '@minglevipe/i18n';
import { duration } from '@minglevipe/tokens';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Comb } from '@/components/comb';
import { Button, TextButton } from '@/components/controls';
import { Icon } from '@/components/icon';
import { Body, Display } from '@/components/text';
import { useTheme } from '@/components/theme';
import { VoteStrips } from '@/components/vote-strips';

const SCENE_MS = 5000;

const SCENES: { title: MessageKey; body: MessageKey; art: () => ReactNode; free: number | null }[] =
  [
    { title: 'welcome.link.title', body: 'welcome.link.body', art: LinkArt, free: 3 },
    { title: 'welcome.poll.title', body: 'welcome.poll.body', art: PollArt, free: null },
    { title: 'welcome.queue.title', body: 'welcome.queue.body', art: QueueArt, free: null },
  ];

/** Üç kısa sahne. Dokununca ilerler, basılı tutunca durur, her an geçilebilir. */
export default function WelcomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const progress = useSharedValue(0);
  const last = index === SCENES.length - 1;
  const scene = SCENES[index]!;

  useEffect(() => {
    progress.value = 0;
  }, [index, progress]);

  useEffect(() => {
    // Hareketi azaltan kişide ve son sahnede kendiliğinden ilerlemez.
    if (reduced || last) {
      progress.value = 1;
      return;
    }
    if (held) return cancelAnimation(progress);
    progress.value = withTiming(
      1,
      { duration: SCENE_MS * (1 - progress.value), easing: Easing.linear },
      (finished) => {
        if (finished) runOnJS(setIndex)(index + 1);
      },
    );
    return () => cancelAnimation(progress);
  }, [index, held, last, reduced, progress]);

  const login = () => router.push('/giris');
  const Art = scene.art;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style="light" />
      <Pressable
        style={{ flex: 1 }}
        accessibilityRole="button"
        accessibilityLabel={`${t(scene.title)}. ${t(scene.body)}`}
        accessibilityHint={last ? undefined : t('common.next')}
        onPress={() => !last && setIndex(index + 1)}
        onLongPress={() => setHeld(true)}
        onPressOut={() => setHeld(false)}
      >
        <View
          style={{
            backgroundColor: theme.primary,
            paddingTop: insets.top + 12,
            paddingHorizontal: 22,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {SCENES.map((s, i) => (
              <Segment key={s.title} state={i < index ? 1 : i > index ? 0 : progress} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 20 }}>
            <Icon name="plans" size={22} color={theme.onPrimary} />
            <Display size={26} color={theme.onPrimary}>
              {t('app.name')}
            </Display>
          </View>
          <Animated.View key={scene.title} entering={FadeIn.duration(duration.slow)}>
            <Display size={62} color={theme.onPrimary} style={{ marginTop: 18 }}>
              {t(scene.title)}
            </Display>
          </Animated.View>
        </View>
        <Comb
          key={index}
          drop
          free={scene.free}
          text={scene.free ? '9 Ocak Cumartesi 20:00' : undefined}
        >
          <Art />
        </Comb>
        <Body style={{ paddingHorizontal: 22, marginTop: 18 }}>{t(scene.body)}</Body>
      </Pressable>
      <View style={{ paddingHorizontal: 22, paddingBottom: insets.bottom + 16, gap: 4 }}>
        <Button
          label={t(last ? 'welcome.start' : 'common.next')}
          onPress={() => (last ? login() : setIndex(index + 1))}
        />
        <View style={{ minHeight: 48 }}>
          {!last && <TextButton label={t('nav.login')} onPress={login} />}
        </View>
      </View>
    </View>
  );
}

function Segment({ state }: { state: number | { value: number } }) {
  const theme = useTheme();
  const fixed = typeof state === 'number' ? state : null;
  const style = useAnimatedStyle(() => ({
    width: `${(fixed ?? (state as { value: number }).value) * 100}%`,
  }));
  return (
    <View style={{ flex: 1, height: 4, backgroundColor: 'rgba(255, 255, 255, 0.35)' }}>
      <Animated.View style={[{ height: 4, backgroundColor: theme.onPrimary }, style]} />
    </View>
  );
}

function LinkArt() {
  return <Display size={44}>{t('places.left', { count: 3 })}</Display>;
}

function PollArt() {
  const days = [
    { day: '15 Ocak', votes: 4 },
    { day: '16 Ocak', votes: 7 },
    { day: '17 Ocak', votes: 2 },
  ];
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map(({ day, votes }) => (
        <View key={day}>
          <Display size={28}>{day}</Display>
          <View style={{ marginVertical: 8 }}>
            <VoteStrips votes={votes} width={106} height={56} />
          </View>
          <Display size={24}>{t('poll.votes', { count: votes })}</Display>
        </View>
      ))}
    </View>
  );
}

function QueueArt() {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 40 }}>
      {[1, 2, 3].map((n) => (
        <Display key={n} size={100} color={n === 1 ? theme.link : theme.textMuted}>
          {n}
        </Display>
      ))}
    </View>
  );
}
