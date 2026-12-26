import { expect, it } from 'vitest';
import { guestVote } from '../src/guest';
import {
  createEvent,
  createEventLink,
  getEvent,
  getInvite,
  getMyEvents,
  listFriends,
  sendFriendRequest,
  vote,
} from '../src/index';
import { adminClient, must, newMember, unique } from './helpers';

const inFuture = (ms: number) => new Date(Date.now() + ms).toISOString();
const DAY = 86_400_000;
const details = {
  title: 'Sinema gecesi',
  description: '',
  timeZone: 'Europe/Istanbul',
  area: 'Moda',
  address: '',
  capacity: null,
  addressApproval: false,
  visibility: 'link' as const,
};

// Zamanlanmış iş dakikada bir çalışır; bu test gerçek kapanışı bekler.
it('süresi dolan oylama kendiliğinden etkinliğe dönüşür', { timeout: 90_000 }, async () => {
  const [host, member] = await Promise.all([newMember('Elif'), newMember('Burak')]);
  const options = [inFuture(DAY), inFuture(2 * DAY)];
  const eventId = must(
    await createEvent(host.client, { ...details, time: { options, closesAt: inFuture(5000) } }),
  );
  const token = must(await createEventLink(host.client, eventId, false));
  const second = must(await getInvite(member.client, token)).poll?.options[1]?.id ?? '';
  await Promise.all([
    vote(member.client, { token }, [second]).then(must),
    guestVote(adminClient(), { token, name: 'Deniz', ipHash: unique() }, [second]).then(must),
  ]);

  let event = must(await getEvent(member.client, eventId));
  expect(event.poll).toMatchObject({ voters: 2, options: [{ votes: 0 }, { votes: 2 }] });
  while (event.status === 'polling') {
    await new Promise((r) => setTimeout(r, 2000));
    event = must(await getEvent(member.client, eventId));
  }
  expect(Date.parse(event.startsAt ?? '')).toBe(Date.parse(options[1]!));
  expect(event).toMatchObject({ poll: null, votedForDate: true, myStatus: null });
  expect(await vote(member.client, { eventId }, [second])).toEqual({
    ok: false,
    error: 'error.pollClosed',
  });
});

it('aynı anda gönderilen karşılıklı istek tek arkadaşlık olur', async () => {
  const [a, b] = await Promise.all([newMember('Elif'), newMember('Burak')]);
  must(
    await createEvent(a.client, {
      ...details,
      visibility: 'friends',
      time: { startsAt: inFuture(DAY) },
    }),
  );
  expect(must(await getMyEvents(b.client))).toHaveLength(0);
  await Promise.all([
    sendFriendRequest(a.client, b.username).then(must),
    sendFriendRequest(b.client, a.username).then(must),
  ]);
  const [friend, ...rest] = must(await listFriends(b.client));
  expect(rest).toHaveLength(0);
  expect(friend).toMatchObject({ id: a.id, state: 'friend' });
  expect(must(await getMyEvents(b.client))).toHaveLength(1);
});
