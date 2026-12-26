import type { EventView } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import { Platform, View } from 'react-native';
import { TextButton } from './controls';
import { Group } from './poster';
import { Body, Display } from './text';

/** Açıklama, adres ve takvime ekleme. */
export function EventDetails({ event }: { event: EventView }) {
  function addToCalendar() {
    if (!event.startsAt) return;
    const startDate = new Date(event.startsAt);
    // Telefonun kendi ekleme penceresini açar; takvim izni istemez.
    void createEventInCalendarAsync({
      title: event.title,
      startDate,
      endDate: new Date(startDate.getTime() + 2 * 3_600_000),
      location: [event.address, event.area].filter(Boolean).join(', '),
      notes: event.description,
    });
  }

  const pending = event.myStatus === 'going' && event.addressApproval;
  const inCalendar = event.startsAt && event.status !== 'cancelled' && Platform.OS !== 'web';
  if (!event.description && !event.hasAddress && !inCalendar) return null;
  return (
    <Group>
      {event.description !== '' && <Body>{event.description}</Body>}
      {event.hasAddress && (
        <View>
          <Display header size={28}>
            {t('event.addressTitle')}
          </Display>
          {event.address ? (
            <Body bold selectable>
              {event.address}
            </Body>
          ) : (
            <Body muted>{t(pending ? 'event.addressPending' : 'event.addressLocked')}</Body>
          )}
        </View>
      )}
      {inCalendar && (
        <TextButton icon="calendar" label={t('event.addToCalendar')} onPress={addToCalendar} />
      )}
    </Group>
  );
}
