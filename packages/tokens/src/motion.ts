// Hareket değerleri tek yerde durur; ekranlar yalnızca bunları kullanır.
// Web CSS linear() eğrisini, mobil aynı sayılarla Reanimated withSpring'i kullanır.

export type Spring = { damping: number; stiffness: number; mass: number };

export const spring = {
  /** Düğme, seçim, basma tepkisi */
  snappy: { damping: 18, stiffness: 320, mass: 0.6 },
  /** Kart, panel, yerleşim değişimi */
  smooth: { damping: 22, stiffness: 180, mass: 1 },
  /** Yalnızca başarı anı */
  bouncy: { damping: 11, stiffness: 160, mass: 0.9 },
} as const satisfies Record<string, Spring>;

/** Yay olmayan geçişler, milisaniye */
export const duration = { instant: 90, fast: 160, base: 240, slow: 380 } as const;

export const pressScale = 0.96;
const STAGGER = 45;
const MAX_DELAY = 360;

/** Sırayla giren parçanın gecikmesi; uzun listede son parçalar birlikte girer. */
export const staggerDelay = (index: number) => Math.min(index * STAGGER, MAX_DELAY);

/** Yayın t anındaki (sn) konumu: 0'dan 1'e */
export function springAt({ damping, stiffness, mass }: Spring, t: number): number {
  const w0 = Math.sqrt(stiffness / mass);
  const ratio = damping / (2 * Math.sqrt(stiffness * mass));
  if (ratio >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - ratio * ratio);
  return (
    1 - Math.exp(-ratio * w0 * t) * (Math.cos(wd * t) + ((ratio * w0) / wd) * Math.sin(wd * t))
  );
}

/** Yayı CSS'e çevirir: { easing: 'linear(0, …, 1)', ms } */
export function springToCss(value: Spring): { easing: string; ms: number } {
  // Hedefe binde beşten fazla uzaklaştığı son an, yayın süresidir.
  let end = 0;
  for (let t = 0; t < 2; t += 0.01) if (Math.abs(1 - springAt(value, t)) > 0.005) end = t + 0.01;
  const steps = 24;
  const points = Array.from({ length: steps + 1 }, (_, i) =>
    i === steps ? '1' : String(Number(springAt(value, (end * i) / steps).toFixed(3))),
  );
  return { easing: `linear(${points.join(',')})`, ms: Math.round(end * 1000) };
}

export function motionCssVariables(): string {
  const springs = Object.entries(spring).flatMap(([name, value]) => {
    const { easing, ms } = springToCss(value);
    return [`--spring-${name}:${easing}`, `--spring-${name}-ms:${ms}ms`];
  });
  const durations = Object.entries(duration).map(([name, ms]) => `--duration-${name}:${ms}ms`);
  return [...springs, ...durations, `--press-scale:${pressScale}`].join(';');
}
