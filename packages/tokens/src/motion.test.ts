import { expect, it } from 'vitest';
import { spring, springAt, springToCss, staggerDelay } from './motion';

const peak = (name: keyof typeof spring) =>
  Math.max(...Array.from({ length: 200 }, (_, i) => springAt(spring[name], i / 100)));

it('yumuşak yay belirgin taşmaz, zıplayan bir kez taşar', () => {
  expect(peak('smooth')).toBeLessThan(1.02);
  expect(peak('bouncy')).toBeGreaterThan(1.1);
});

it('CSS eğrisi 0 ile başlar, 1 ile biter ve kısa sürer', () => {
  for (const value of Object.values(spring)) {
    const { easing, ms } = springToCss(value);
    expect(easing).toMatch(/^linear\(0,.*,1\)$/);
    expect(ms).toBeLessThan(1000);
  }
});

it('sıralı girişin gecikmesi sınırlıdır', () => {
  expect(staggerDelay(1)).toBe(45);
  expect(staggerDelay(50)).toBe(360);
});
