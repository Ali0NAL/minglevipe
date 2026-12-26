import { getMyEvents, unreadCount } from '@minglevipe/api';
import {
  arrangePlans,
  edgeText,
  formatDay,
  formatEventTime,
  formatWeekdayTime,
  freePlaces,
  isUnanswered,
  myState,
  whenWhere,
  type EventView,
} from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Button, Field, IconButton } from '@/components/controls';
import { Group, Poster, SheetLine } from '@/components/poster';
import { Press } from '@/components/press';
import { RemoteState } from '@/components/remote-state';
import { Body, Display, ErrorText, Subtitle } from '@/components/text';
import { useTheme } from '@/components/theme';
import { VoteStrips } from '@/components/vote-strips';
import { tokenFromText } from '@/lib/invite-link';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

export default function PlansScreen() {
  const router = useRouter();
  const theme = useTheme();
  const events = useRemote(useCallback(() => getMyEvents(supabase), []));
  const unread = useRemote(useCallback(() => unreadCount(supabase), []));

  const open = (event: EventView) =>
    router.push({ pathname: '/etkinlik/[id]', params: { id: event.id } });
  const { next, votes, rest } = arrangePlans(events.data ?? []);
  const empty = events.data?.length === 0;
  const state = next && myState(next);

  return (
    <Poster
      name={t('plans.title')}
      title={next?.title ?? t(empty ? 'plans.empty' : 'plans.next')}
      free={next && freePlaces(next)}
      stripText={next?.startsAt ? formatEventTime(next.startsAt, next.timeZone) : undefined}
      refreshing={events.refreshing}
      onRefresh={() => Promise.all([events.refresh(), unread.reload()])}
      action={<Bell count={unread.data ?? 0} onPress={() => router.push('/bildirimler')} />}
      sheet={
        next ? (
          <>
            <SheetLine>{whenWhere(next)}</SheetLine>
            <View style={{ marginTop: 12 }}>
              <Button small tone="sheet" label={t('mail.open')} onPress={() => open(next)} />
            </View>
          </>
        ) : (
          empty && (
            <Body color={theme.onPrimary} style={{ marginTop: 8 }}>
              {t('plans.emptyIntro')}
            </Body>
          )
        )
      }
      edge={
        next &&
        state && (
          <>
            <Display size={44}>{state.label}</Display>
            <Body>{next.capacity ? edgeText(next).title : state.detail}</Body>
          </>
        )
      }
    >
      <RemoteState {...events} />
      {votes.map((event) => (
        <VoteCall key={event.id} event={event} onPress={() => open(event)} />
      ))}
      {rest.length > 0 && (
        <View>
          {rest.map((event, i) => (
            <PlanRow key={event.id} event={event} first={i === 0} onPress={() => open(event)} />
          ))}
        </View>
      )}
      {empty && <Button label={t('event.new')} onPress={() => router.push('/yeni')} />}
      <PasteInvite />
    </Poster>
  );
}

function Bell({ count, onPress }: { count: number; onPress: () => void }) {
  const theme = useTheme();
  const label = count ? t('notifications.unread', { count }) : t('notifications.title');
  return (
    <View>
      <IconButton icon="bell" label={label} color={theme.onPrimary} onPress={onPress} />
      {count > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 26,
            top: 4,
            minWidth: 20,
            height: 20,
            paddingHorizontal: 5,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.background,
            transform: [{ rotate: '4deg' }],
          }}
        >
          <Body bold style={{ fontSize: 13, lineHeight: 18 }} maxFontSizeMultiplier={1.2}>
            {count > 9 ? '9+' : count}
          </Body>
        </View>
      )}
    </View>
  );
}

/** Oyu beklenen oylama */
function VoteCall({ event, onPress }: { event: EventView; onPress: () => void }) {
  if (!event.poll) return null;
  return (
    <Group gap={16}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Subtitle>{event.title}</Subtitle>
          <Body small>
            {t('plans.voteUntil', { date: formatEventTime(event.poll.closesAt, event.timeZone) })}
          </Body>
        </View>
        <Button
          small
          label={t('plans.vote')}
          accessibilityLabel={`${t('plans.vote')}: ${event.title}`}
          onPress={onPress}
        />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {event.poll.options.map((option) => (
          <View key={option.id} style={{ width: 104 }}>
            <Display size={26}>{formatDay(option.startsAt, event.timeZone)}</Display>
            <Body small muted>
              {formatWeekdayTime(option.startsAt, event.timeZone)}
            </Body>
            <View style={{ marginVertical: 6 }}>
              <VoteStrips votes={option.votes} width={102} height={52} />
            </View>
            <Display size={22}>{t('poll.votes', { count: option.votes })}</Display>
          </View>
        ))}
      </View>
    </Group>
  );
}

function PlanRow(props: { event: EventView; first: boolean; onPress: () => void }) {
  const { event } = props;
  const theme = useTheme();
  const state = myState(event);
  const title = isUnanswered(event)
    ? t('plans.friendInvite', { title: event.title, name: event.hostName })
    : event.title;
  return (
    <Press
      accessibilityRole="link"
      accessibilityLabel={`${title}. ${whenWhere(event)}. ${state.label} ${state.detail}`}
      onPress={props.onPress}
      style={{
        flexDirection: 'row',
        gap: 14,
        paddingVertical: 12,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: theme.border,
      }}
    >
      <View style={{ flex: 1 }}>
        <Display size={28}>{title}</Display>
        <Body small>{whenWhere(event)}</Body>
      </View>
      <View style={{ alignItems: 'flex-end', maxWidth: '40%' }}>
        <Display size={25}>{state.label}</Display>
        {state.detail !== '' && (
          <Body small style={{ textAlign: 'right' }}>
            {state.detail}
          </Body>
        )}
      </View>
    </Press>
  );
}

function PasteInvite() {
  const router = useRouter();
  const [link, setLink] = useState('');
  const [error, setError] = useState<MessageKey | null>(null);

  function openInvite() {
    const token = tokenFromText(link);
    setError(token ? null : 'error.linkInvalid');
    if (!token) return;
    setLink('');
    router.push({ pathname: '/e/[token]', params: { token } });
  }

  return (
    <Group gap={4}>
      <Field
        label={t('link.paste')}
        value={link}
        onChangeText={setLink}
        onSubmitEditing={openInvite}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button tone="second" label={t('link.open')} onPress={openInvite} />
      <ErrorText>{error && t(error)}</ErrorText>
    </Group>
  );
}
