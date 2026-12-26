import { expect, it } from 'vitest';
import { hangingStrips, SIDE_STRIPS, titleSize, voteStrips } from './paper';

it('boş yer kadar koçan sarkar, en çok 14', () => {
  expect(hangingStrips(3, 100)).toHaveLength(3);
  expect(hangingStrips(0, 100)).toHaveLength(0);
  expect(hangingStrips(-1, 100)).toHaveLength(0);
  expect(hangingStrips(500, 100)).toHaveLength(14);
});

it('yer dolunca kalan koçanlar yerinden oynamaz', () => {
  expect(hangingStrips(4, 100).slice(0, 3)).toEqual(hangingStrips(3, 100));
});

it('yazının yanında kalan koçanlar sağ yarıdadır', () => {
  for (const strip of hangingStrips(SIDE_STRIPS, 100)) expect(strip.x).toBeGreaterThan(195);
});

it('oy şeritleri birbirine değmez', () => {
  for (const votes of [2, 7, 24]) {
    const strips = voteStrips(votes, 102, 66)
      .split('M')
      .slice(1)
      .map((d) => [...d.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map((m) => Number(m[1])));
    expect(strips).toHaveLength(votes);
    strips
      .slice(1)
      .forEach((xs, i) => expect(Math.min(...xs)).toBeGreaterThan(Math.max(...strips[i]!)));
  }
});

it('uzun kelime ve uzun başlık küçülür', () => {
  expect(titleSize('Halı saha maçı', 346, 128)).toBeGreaterThan(100);
  expect(titleSize('Çekoslovakyalılaştıramadıklarımızdan mısınız', 346, 128)).toBeLessThan(40);
});
