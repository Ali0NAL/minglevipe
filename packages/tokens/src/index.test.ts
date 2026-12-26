import { describe, expect, it } from 'vitest';
import { dark, light, toCssVariables, type Theme } from './index';

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each<[string, Theme]>([
  ['açık', light],
  ['koyu', dark],
])('%s tema', (_name, t) => {
  it('metinler okunur (WCAG AA, 4.5:1)', () => {
    for (const bg of [t.background, t.surface]) {
      for (const fg of [t.text, t.textMuted, t.danger, t.link]) {
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrast(t.onPrimary, t.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.onSecondary, t.secondary)).toBeGreaterThanOrEqual(4.5);
  });

  it('çizgi ve kâğıt zeminden ayırt edilir (3:1)', () => {
    expect(contrast(t.border, t.background)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.primary, t.background)).toBeGreaterThanOrEqual(3);
  });
});

it('CSS değişkeni adlarını çevirir', () => {
  expect(toCssVariables(light)).toContain('--text-muted:#5C3A55');
});
