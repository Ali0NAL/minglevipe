import { expect, it } from 'vitest';
import { notificationText, notificationTypeSchema } from './index';

const data = {
  title: 'Maç',
  startsAt: '2027-03-14T17:00:00Z',
  timeZone: 'Europe/Istanbul',
  area: 'Moda',
  name: 'Deniz',
  status: 'going' as const,
};

it.each(notificationTypeSchema.options)('%s metninde boş yer kalmaz', (type) => {
  const text = notificationText({ type, data });
  expect(text.title).not.toBe('');
  expect(`${text.title} ${text.body}`).not.toMatch(/[{}]|undefined/);
});

it('günü etkinliğin saat diliminde yazar', () => {
  expect(notificationText({ type: 'date_set', data }).body).toContain('14 Mart Pazar 20:00');
});
