import { finalizePoll, respond, vote, type EventRef } from '@minglevipe/api';
import { isFull, replyState, type EventView, type Reply, type Result } from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { spring } from '@minglevipe/tokens';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { haptic } from '@/lib/haptics';
import { supabase } from '@/lib/supabase';
import { Button } from './controls';
import { TornSide } from './paper';
import { PollVote } from './poll-vote';
import { Group } from './poster';
import { Body, Display, ErrorText, Subtitle } from './text';
import { useTheme } from './theme';

const REPLIES: Reply[] = ['going', 'maybe', 'declined'];

/** Üyenin oyu ya da cevabı. */
export function EventReply(props: {
  event: EventView;
  target: EventRef;
  onChanged: () => unknown;
}) {
  const { event, target } = props;
  const [busy, setBusy] = useState(false);
  const [replied, setReplied] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  const state = replyState(event);
  if (state === 'cancelled') return null;
  if (state === 'started') return <Body>{t('event.started')}</Body>;
  if (event.isHost && !event.poll) return null;

  async function run(action: Promise<Result<unknown>>) {
    setBusy(true);
    const result = await action;
    setError(result.ok ? null : result.error);
    if (result.ok) haptic.success();
    setReplied(result.ok);
    await props.onChanged();
    setBusy(false);
  }

  return (
    <Group>
      {event.poll ? (
        <PollVote
          event={event}
          poll={event.poll}
          busy={busy}
          onVote={(ids) => void run(vote(supabase, target, ids))}
          onFinalize={(id) => void run(finalizePoll(supabase, event.id, id))}
        />
      ) : (
        <ReplyChoice
          event={event}
          busy={busy}
          fresh={replied}
          onReply={(r) => void run(respond(supabase, target, r))}
        />
      )}
      <ErrorText>{error && t(error)}</ErrorText>
    </Group>
  );
}

function ReplyChoice(props: {
  event: EventView;
  busy: boolean;
  fresh: boolean;
  onReply: (reply: Reply) => void;
}) {
  const { event } = props;
  const chosen = event.myStatus === 'waitlisted' ? 'going' : event.myStatus;
  return (
    <>
      <Subtitle>{t('reply.title')}</Subtitle>
      {event.votedForDate && <Body>{t('poll.votedForDate')}</Body>}
      {chosen !== 'going' && isFull(event) && <Body>{t('reply.full')}</Body>}
      {event.myStatus && !props.busy && (
        <Stub key={event.myStatus} event={event} fresh={props.fresh} />
      )}
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {REPLIES.map((value) => (
          <View key={value} style={{ flex: value === 'going' ? 1.7 : 1 }}>
            <Button
              label={t(`reply.${value}`)}
              size={value === 'going' ? 30 : 25}
              tone={(chosen ? chosen === value : value === 'going') ? 'first' : 'second'}
              icon={chosen === value ? 'check' : undefined}
              selected={chosen === value}
              disabled={props.busy}
              onPress={() => props.onReply(value)}
            />
          </View>
        ))}
      </View>
      {event.myStatus && (
        <Body small muted>
          {t('reply.change')}
        </Body>
      )}
    </>
  );
}

/** Koparılan koçan: kişinin elinde kalan cevabı */
function Stub({ event, fresh }: { event: EventView; fresh: boolean }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const drop = useSharedValue(fresh && !reduced ? 1 : 0);
  useEffect(() => {
    drop.value = withSpring(0, spring.bouncy);
  }, [drop]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: drop.value * -40 }, { rotate: `${-1.2 - drop.value * 6}deg` }],
  }));
  if (!event.myStatus) return null;
  const queued = event.myStatus === 'waitlisted';
  return (
    <Animated.View
      accessible
      accessibilityLiveRegion="polite"
      style={[
        {
          marginLeft: 10,
          paddingVertical: 14,
          paddingLeft: 24,
          paddingRight: 16,
          backgroundColor: theme.primary,
        },
        style,
      ]}
    >
      <TornSide color={theme.primary} />
      <Display size={44} color={theme.onPrimary}>
        {queued ? t('status.waitlisted') : t(`mine.${event.myStatus as Reply}`)}
      </Display>
      {queued && (
        <Body color={theme.onPrimary}>
          {t('reply.waitlisted', { position: event.myQueuePosition ?? '' })}
        </Body>
      )}
    </Animated.View>
  );
}
