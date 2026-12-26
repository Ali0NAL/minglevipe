// Koparmalı ilanın çizimi. Web SVG'si ve react-native-svg aynı yolları kullanır.

/** 0-1 arası, sayıya bağlı sabit değer: aynı şerit her çizimde aynı yırtılır. */
function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
}

const round = (n: number) => Number(n.toFixed(1));

type Point = [number, number];
const polygon = (points: Point[]) =>
  `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`;

export const COMB_WIDTH = 390;
export const EDGE_HEIGHT = 26;
const SLOTS = 14;
const GAP = 2;
export const STRIP_WIDTH = (COMB_WIDTH - GAP * (SLOTS - 1)) / SLOTS;

// Koçanlar bu sırayla sarkar: az yer kaldıysa hepsi sağda durur, sola yazı sığar.
const HANG_ORDER = [12, 10, 8, 13, 11, 9, 6, 4, 2, 0, 7, 5, 3, 1];
/** Bundan çok koçan varsa yazı koçanların yanına değil altına gelir. */
export const SIDE_STRIPS = 6;

/** İlanın yırtılmış alt kenarı. Sarkan koçanların altında da çizilidir; koçan kopunca görünür. */
export const tornEdge: string = Array.from({ length: SLOTS }, (_, slot) => {
  const left = slot * (STRIP_WIDTH + GAP);
  const depth = 9 + noise(slot) * 11;
  const jag = Array.from({ length: 7 }, (_, i): Point => [
    left + STRIP_WIDTH - (STRIP_WIDTH / 6) * i,
    depth + noise(slot * 10 + i) * 5,
  ]);
  return polygon([[left, 0], [left + STRIP_WIDTH, 0], ...jag]);
}).join('');

export type HangingStrip = {
  slot: number;
  x: number;
  path: string;
  /** Alt ucun yana kayması ve sağ alt köşenin kısalığı */
  lean: number;
  cut: number;
};

/** Boş yer sayısı kadar sarkan koçan (en çok 14). Yollar koçanın kendi köşesine göredir. */
export function hangingStrips(free: number, length: number): HangingStrip[] {
  return HANG_ORDER.slice(0, Math.max(0, free)).map((slot) => {
    const lean = (noise(slot + 40) - 0.5) * 3;
    const cut = 1 + noise(slot + 60) * 3;
    return {
      slot,
      x: round(slot * (STRIP_WIDTH + GAP)),
      lean,
      cut,
      path: polygon([
        [0, 0],
        [STRIP_WIDTH, 0],
        [STRIP_WIDTH + lean, length - cut],
        [lean, length],
      ]),
    };
  });
}

const MAX_VOTES = 24;

/** Oylar: her oy, koparılmış bir şerit. Çok oyda şeritler incelir ama birbirine değmez. */
export const voteStrips = (votes: number, width: number, height: number): string =>
  voteStripPaths(votes, width, height).join('');

/** Aynı şeritler tek tek; sırayla hareket ettirmek için */
export function voteStripPaths(votes: number, width: number, height: number): string[] {
  const count = Math.min(votes, MAX_VOTES);
  const step = Math.min(height * 0.26, width / Math.max(count, 1));
  const strip = step * 0.74;
  return Array.from({ length: count }, (_, i) => {
    const lean = (noise(i + 80) - 0.5) * (step - strip) * 0.7;
    const top = Array.from({ length: 5 }, (_, j): Point => [
      i * step + (strip / 4) * j,
      height * 0.16 * noise(i * 7 + j),
    ]);
    return polygon([...top, [i * step + strip + lean, height * 0.97], [i * step + lean, height]]);
  });
}

/** Koparılmış koçanın yırtık sol kenarı; genişliği 0-10 arası. */
export function tornSide(height: number): string {
  const steps = 12;
  const jag = Array.from({ length: steps + 1 }, (_, i): Point => [
    noise(i + 120) * 8,
    height - (height / steps) * i,
  ]);
  return polygon([[10, 0], [10, height], ...jag]);
}

/** Başlığın boyu: en uzun kelime sığar, uzun başlık en çok üç satıra yayılır. */
export function titleSize(title: string, width: number, max: number): number {
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length), 1);
  const byWord = width / (longest * 0.41);
  const byLines = title.length <= 20 ? max : (width * 3) / (title.length * 0.4);
  return Math.round(Math.max(30, Math.min(max, byWord, byLines)));
}
