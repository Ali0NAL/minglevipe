import { expect, it } from 'vitest';
import {
  createEvent,
  createEventLink,
  deleteAccount,
  getProfile,
  listMessages,
  myNotifications,
  respond,
  sendMessage,
  watchMessages,
} from '../src/index';
import { must, newClient, newMember } from './helpers';

const details = {
  title: 'Kahve',
  description: '',
  timeZone: 'Europe/Istanbul',
  area: 'Moda',
  address: '',
  capacity: null,
  addressApproval: false,
  visibility: 'link' as const,
};

it('mesaj canlı gelir; hesap silinince katılana haber kalır', { timeout: 30_000 }, async () => {
  const [host, member] = await Promise.all([newMember('Elif'), newMember('Burak')]);
  const startsAt = new Date(Date.now() + 86_400_000).toISOString();
  const eventId = must(await createEvent(host.client, { ...details, time: { startsAt } }));
  const token = must(await createEventLink(host.client, eventId, false));
  must(await respond(member.client, { token }, 'going'));

  let changes = 0;
  const stop = watchMessages(member.client, eventId, () => changes++);
  await expect.poll(() => changes, { timeout: 10_000 }).toBe(1); // bağlandı
  must(await sendMessage(host.client, eventId, 'Selam'));
  await expect.poll(() => changes, { timeout: 10_000 }).toBe(2); // mesaj haberi
  expect(must(await listMessages(member.client, eventId))).toMatchObject([
    { body: 'Selam', name: 'Elif', mine: false },
  ]);
  stop();

  // Giriş yapmamış biri özel kanala bağlanamaz.
  let leaked = 0;
  const stopStranger = watchMessages(newClient(), eventId, () => leaked++);
  await new Promise((r) => setTimeout(r, 1500));
  must(await sendMessage(host.client, eventId, 'Gizli'));
  await new Promise((r) => setTimeout(r, 1000));
  expect(leaked).toBe(0);
  stopStranger();

  must(await deleteAccount(host.client));
  expect(must(await getProfile(host.client, host.id))).toBeNull();
  expect(must(await myNotifications(member.client))[0]).toMatchObject({ type: 'event_cancelled' });
});
