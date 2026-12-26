import { expect, it } from 'vitest';
import { guestGetInvite, guestRespond } from '../src/guest';
import {
  cancelEvent,
  claimGuest,
  createEvent,
  createEventLink,
  getEvent,
  getInvite,
  getMyEvents,
  respond,
  updateEvent,
} from '../src/index';
import { adminClient, must, newMember, unique } from './helpers';

const details = {
  title: 'Halı saha',
  description: '',
  timeZone: 'Europe/Istanbul',
  area: 'Kadıköy',
  address: 'Gizli Sokak 5',
  capacity: 4,
  addressApproval: false,
  visibility: 'link' as const,
};
const startsAt = new Date(Date.now() + 86_400_000).toISOString();
const fixed = { ...details, time: { startsAt } };

it('son yerleri aynı anda isteyen misafirler kontenjanı aşamaz', async () => {
  const admin = adminClient();
  const host = await newMember('Elif');
  const eventId = must(await createEvent(host.client, fixed));
  const token = must(await createEventLink(host.client, eventId, false));

  const ipHash = unique();
  const replies = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      guestRespond(admin, { token, name: `Misafir ${i}`, ipHash }, 'going'),
    ),
  );
  const guests = replies.map((r) => must(r).editToken ?? '');
  let event = must(await getEvent(host.client, eventId));
  expect(event.counts).toEqual({ going: 4, maybe: 0, waitlisted: 9 });

  // Kontenjana giren üç misafir aynı anda ayrılınca üç yedek girer.
  const views = await Promise.all(guests.map((g) => guestGetInvite(admin, token, g)));
  const going = guests.filter((_, i) => must(views[i]!).myStatus === 'going');
  expect(going).toHaveLength(3);
  await Promise.all(
    going.map((editToken) =>
      guestRespond(admin, { token, name: 'Ayrılan', ipHash, editToken }, 'declined').then(must),
    ),
  );
  event = must(await getEvent(host.client, eventId));
  expect(event.counts).toEqual({ going: 4, maybe: 0, waitlisted: 6 });

  must(await updateEvent(host.client, eventId, { ...details, startsAt, capacity: null }));
  event = must(await getEvent(host.client, eventId));
  expect(event.counts).toEqual({ going: 10, maybe: 0, waitlisted: 0 });
});

it('misafir cevabı üyeliğe taşınır ve etkinlik planlarda görünür', async () => {
  const admin = adminClient();
  const [host, member] = [await newMember('Elif'), await newMember('Burak')];
  const eventId = must(await createEvent(host.client, fixed));
  const token = must(await createEventLink(host.client, eventId, false));
  const { editToken } = must(
    await guestRespond(admin, { token, name: 'Burak', ipHash: unique() }, 'going'),
  );

  expect(must(await getInvite(member.client, token)).myStatus).toBeNull();
  expect(must(await claimGuest(member.client, editToken ?? ''))).toBe(true);
  const [mine] = must(await getMyEvents(member.client));
  expect(mine).toMatchObject({ id: eventId, myStatus: 'going', address: 'Gizli Sokak 5' });

  must(await cancelEvent(host.client, eventId));
  expect(await respond(member.client, { eventId }, 'maybe')).toEqual({
    ok: false,
    error: 'event.cancelled',
  });
});
