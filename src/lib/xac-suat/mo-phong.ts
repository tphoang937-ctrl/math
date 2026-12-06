/** Các mô phỏng dùng trong minh hoạ (luôn nhận hạt giống để tái lập được). */
import { createRng } from './ngau-nhien';

/** n lần thử Bernoulli(p) độc lập: mảng 0/1. Cùng hạt giống thì dãy dài hơn kéo dài dãy ngắn hơn. */
export function simulateBernoulli(seed: number, p: number, n: number): (0 | 1)[] {
  const rng = createRng(seed);
  return Array.from({ length: n }, () => (rng() < p ? 1 : 0));
}

/** Trung bình cộng của k phần tử đầu, với k = 1..n. */
export function runningMean(xs: number[]): number[] {
  let s = 0;
  return xs.map((x, i) => (s += x) / (i + 1));
}
