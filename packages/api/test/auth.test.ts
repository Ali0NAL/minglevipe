import { expect, it } from 'vitest';
import { createProfile, getProfile, requestEmailCode, verifyEmailCode } from '../src/index';
import { newClient, signIn } from './helpers';

it('aynı hesap iki ayrı istemciden giriş yapar ve aynı profili görür', async () => {
  const tag = Date.now().toString(36);
  const email = `test-${tag}@test.local`;
  const web = newClient();
  const mobile = newClient();

  const id = await signIn(web, email);
  expect(await getProfile(web, id)).toEqual({ ok: true, data: null });
  const created = await createProfile(web, id, {
    displayName: 'Test',
    username: `t_${tag}`,
    isAdult: true,
  });
  expect(created.ok).toBe(true);

  await new Promise((r) => setTimeout(r, 1100)); // iki kod arasında en az 1 sn gerekir
  expect(await signIn(mobile, email)).toBe(id);
  expect(await getProfile(mobile, id)).toEqual(created);

  const other = newClient();
  const otherId = await signIn(other, `diger-${tag}@test.local`);
  expect(await getProfile(other, id)).toEqual({ ok: true, data: null });
  expect(
    await createProfile(other, otherId, { displayName: 'D', username: `t_${tag}`, isAdult: true }),
  ).toEqual({ ok: false, error: 'error.usernameTaken' });
});

it('yanlış kodu reddeder', async () => {
  const client = newClient();
  const email = `yanlis-${Date.now().toString(36)}@test.local`;
  await requestEmailCode(client, email);
  expect(await verifyEmailCode(client, email, '000000')).toEqual({
    ok: false,
    error: 'error.codeInvalid',
  });
});
