/**
 * Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32) và các hàm sinh mẫu.
 * Mọi mô phỏng trong bài học nhận một Rng để test tái lập được.
 */
export type Rng = () => number;

/** Trả về hàm sinh số đều trên [0, 1), xác định hoàn toàn bởi hạt giống. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleUniform(rng: Rng, a = 0, b = 1): number {
  return a + (b - a) * rng();
}

/** Box–Muller. */
export function sampleNormal(rng: Rng, mu = 0, sigma = 1): number {
  let u = rng();
  while (u === 0) u = rng();
  const v = rng();
  return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function sampleExp(rng: Rng, lambda: number): number {
  return -Math.log(1 - rng()) / lambda;
}

export function sampleBernoulli(rng: Rng, p: number): 0 | 1 {
  return rng() < p ? 1 : 0;
}

/** Lấy một giá trị theo bảng phân phối (values[i] với xác suất probs[i]). */
export function sampleDiscrete<T>(rng: Rng, values: T[], probs: number[]): T {
  const u = rng() * probs.reduce((a, b) => a + b, 0);
  let s = 0;
  for (let i = 0; i < values.length; i++) {
    s += probs[i]!;
    if (u < s) return values[i]!;
  }
  return values[values.length - 1]!;
}

export function sampleBinomial(rng: Rng, n: number, p: number): number {
  let k = 0;
  for (let i = 0; i < n; i++) if (rng() < p) k++;
  return k;
}

/** Knuth (đủ cho λ vừa phải dùng trong minh hoạ). */
export function samplePoisson(rng: Rng, lambda: number): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rng();
  } while (p > L);
  return k - 1;
}

export function sampleMany<T>(gen: () => T, n: number): T[] {
  return Array.from({ length: n }, gen);
}
