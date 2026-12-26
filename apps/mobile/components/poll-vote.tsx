import {
  formatDay,
  formatEventTime,
  formatWeekdayTime,
  type EventView,
  type Poll,
} from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { confirm } from '@/lib/confirm';
import { haptic } from '@/lib/haptics';
import { Button, Mark, TextButton } from './controls';
import { Group } from './poster';
import { Press } from './press';
import { Body, Display, Subtitle } from './text';
import { useTheme } from './theme';
import { VoteStrips } from './vote-strips';

export function PollVote(props: {
  event: EventView;
  poll: Poll;
  busy: boolean;
  onVote: (optionIds: string[]) => void;
  onFinalize: (optionId: string) => void;
}) {
  const { event, poll } = props;
  const theme = useTheme();
  const [chosen, setChosen] = useState(
    () => new Set(poll.options.filter((o) => o.mine).map((o) => o.id)),
  );
  const closed = poll.closedAt !== null;

  function toggle(id: string) {
    haptic.select();
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  async function finalize(id: string, date: string) {
    const agreed = await confirm(t('poll.finalizeConfirm', { date }), t('poll.finalize'));
    if (agreed) props.onFinalize(id);
  }

  return (
    <Group>
      <View>
        <Subtitle>{t('poll.title')}</Subtitle>
        <Body>
          {t(closed ? (event.isHost ? 'poll.closedHost' : 'poll.closedGuest') : 'poll.intro')}
        </Body>
      </View>
      <View>
        {poll.options.map((option, i) => {
          const date = formatEventTime(option.startsAt, event.timeZone);
          const votes = t('poll.votes', { count: option.votes });
          return (
            <View
              key={option.id}
              style={{ borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}
            >
              <Press
                role={closed ? undefined : 'checkbox'}
                aria-checked={closed ? undefined : chosen.has(option.id)}
                aria-label={`${date}, ${votes}`}
                disabled={closed}
                onPress={() => toggle(option.id)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 74 }}
              >
                {!closed && <Mark checked={chosen.has(option.id)} />}
                <View style={{ width: 116 }}>
                  <Display size={28}>{formatDay(option.startsAt, event.timeZone)}</Display>
                  <Body small muted>
                    {formatWeekdayTime(option.startsAt, event.timeZone)}
                  </Body>
                </View>
                <View style={{ flex: 1 }}>
                  <VoteStrips votes={option.votes} />
                </View>
                <Display size={24}>{votes}</Display>
              </Press>
              {event.isHost && (
                <TextButton
                  label={t('poll.finalize')}
                  disabled={props.busy}
                  onPress={() => void finalize(option.id, date)}
                />
              )}
            </View>
          );
        })}
      </View>
      {!closed && (
        <Button
          label={t('poll.save')}
          disabled={props.busy}
          onPress={() => props.onVote([...chosen])}
        />
      )}
      {!closed && !props.busy && poll.options.some((o) => o.mine) && (
        <Body accessibilityLiveRegion="polite">{t('poll.saved')}</Body>
      )}
    </Group>
  );
}
