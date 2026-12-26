import { expect, it } from 'vitest';
import { codeSchema, emailSchema, profileSchema, validate } from './index';

const profile = { displayName: ' Elif ', username: 'Elif_K', isAdult: true };

it('e-postayı temizler ve doğrular', () => {
  expect(validate(emailSchema, ' Elif@Example.COM ')).toEqual({
    ok: true,
    data: 'elif@example.com',
  });
  expect(validate(emailSchema, 'elif@')).toEqual({ ok: false, error: 'error.email' });
});

it('yalnızca 6 haneli kodu kabul eder', () => {
  expect(validate(codeSchema, ' 012345 ')).toEqual({ ok: true, data: '012345' });
  for (const bad of ['12345', '1234567', '12a456', '']) {
    expect(validate(codeSchema, bad)).toEqual({ ok: false, error: 'error.codeFormat' });
  }
});

it('profili temizler', () => {
  expect(validate(profileSchema, profile)).toEqual({
    ok: true,
    data: { displayName: 'Elif', username: 'elif_k', isAdult: true },
  });
});

it.each([
  [{ displayName: '   ' }, 'error.displayName'],
  [{ displayName: 'a'.repeat(51) }, 'error.displayName'],
  [{ username: 'ab' }, 'error.username'],
  [{ username: 'çiçek' }, 'error.username'],
  [{ username: 'a'.repeat(21) }, 'error.username'],
  [{ isAdult: false }, 'error.adult'],
])('hatalı profili reddeder: %o', (change, error) => {
  expect(validate(profileSchema, { ...profile, ...change })).toEqual({ ok: false, error });
});
