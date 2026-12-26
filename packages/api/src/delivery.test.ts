import { expect, it } from 'vitest';
import { deliverPending, type Mail } from './delivery';
import type { Client } from './index';

const item = {
  id: 'n1',
  type: 'event_cancelled',
  data: { title: '<b>Maç</b>', startsAt: '2027-03-14T17:00:00Z', timeZone: 'Europe/Istanbul' },
  eventId: 'e1',
  isGuest: false,
  mailId: 'm1',
  tokens: [] as string[],
  email: null as string | null,
};

function fakeQueue(items: (typeof item)[]) {
  const finished: { p_ids: string[]; p_dead_tokens: string[] }[] = [];
  const rpc = (name: string, args?: (typeof finished)[number]) => {
    if (name === 'finish_deliveries' && args) finished.push(args);
    return Promise.resolve({ data: name === 'claim_deliveries' ? items : null, error: null });
  };
  return { client: { rpc } as unknown as Client, finished };
}
const siteUrl = 'https://ornek.test';

it('e-postada kullanıcı metnini HTML olarak çalıştırmaz, linkleri ekler', async () => {
  const queue = fakeQueue([{ ...item, email: 'a@test.local' }]);
  const mails: Mail[] = [];
  const sendMail = (mail: Mail) => Promise.resolve(void mails.push(mail));
  expect(await deliverPending(queue.client, { siteUrl, sendMail })).toEqual({ sent: 1, failed: 0 });
  expect(mails[0]?.html).not.toContain('<b>');
  expect(mails[0]?.html).toContain('https://ornek.test/etkinlik/e1');
  expect(mails[0]?.text).toContain('https://ornek.test/e-posta-kapat/m1');
});

it('gönderilemeyen e-posta kuyrukta kalır, adresi olmayan kapanır', async () => {
  const queue = fakeQueue([
    { ...item, email: 'a@test.local' },
    { ...item, id: 'n2' },
  ]);
  const sendMail = () => Promise.reject(new Error('SMTP kapalı'));
  expect(await deliverPending(queue.client, { siteUrl, sendMail })).toEqual({ sent: 0, failed: 1 });
  expect(queue.finished).toEqual([{ p_ids: ['n2'], p_dead_tokens: [] }]);
});

it('silinmiş uygulamanın cihaz anahtarını temizler, geçici hatayı yeniden dener', async () => {
  const queue = fakeQueue([
    { ...item, tokens: ['ok'] },
    { ...item, id: 'n2', tokens: ['dead'] },
    { ...item, id: 'n3', tokens: ['busy'] },
  ]);
  const tickets = [
    { status: 'ok' },
    { status: 'error', details: { error: 'DeviceNotRegistered' } },
    { status: 'error', details: { error: 'MessageRateExceeded' } },
  ];
  await deliverPending(queue.client, {
    siteUrl,
    sendMail: () => Promise.resolve(),
    fetch: () => Promise.resolve(Response.json({ data: tickets })),
  });
  expect(queue.finished).toEqual([{ p_ids: ['n1', 'n2'], p_dead_tokens: ['dead'] }]);
});
