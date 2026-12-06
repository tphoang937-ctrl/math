/** Vectơ ngẫu nhiên rời rạc (X, Y) cho bằng bảng phân phối đồng thời; mẫu chuẩn hai chiều có hạt giống. */
import { createRng, sampleNormal } from './ngau-nhien';
import type { BangPhanPhoi } from './roi-rac';

export interface BangDongThoi {
  /** giá trị của X (theo hàng) */
  x: number[];
  /** giá trị của Y (theo cột) */
  y: number[];
  /** p[i][j] = P(X = x[i], Y = y[j]) */
  p: number[][];
}

const EPS = 1e-9;

export function bienX(b: BangDongThoi): BangPhanPhoi {
  return { x: b.x, p: b.p.map((h) => h.reduce((s, v) => s + v, 0)) };
}

export function bienY(b: BangDongThoi): BangPhanPhoi {
  return { x: b.y, p: b.y.map((_, j) => b.p.reduce((s, h) => s + h[j], 0)) };
}

/** X, Y độc lập khi p_ij = P(X = x_i)·P(Y = y_j) với mọi ô. */
export function docLap(b: BangDongThoi, tol = 1e-9): boolean {
  const px = bienX(b).p;
  const py = bienY(b).p;
  return b.p.every((h, i) => h.every((v, j) => Math.abs(v - px[i] * py[j]) <= tol));
}

const kv = (d: BangPhanPhoi, g: (t: number) => number = (t) => t) => d.x.reduce((s, v, i) => s + g(v) * d.p[i], 0);

export function kyVongTich(b: BangDongThoi): number {
  let s = 0;
  b.p.forEach((h, i) => h.forEach((v, j) => (s += b.x[i] * b.y[j] * v)));
  return s;
}

export function hiepPhuongSai(b: BangDongThoi): number {
  return kyVongTich(b) - kv(bienX(b)) * kv(bienY(b));
}

export function heSoTuongQuan(b: BangDongThoi): number {
  const X = bienX(b);
  const Y = bienY(b);
  const dx = kv(X, (t) => t * t) - kv(X) ** 2;
  const dy = kv(Y, (t) => t * t) - kv(Y) ** 2;
  if (dx < EPS || dy < EPS) return NaN;
  return hiepPhuongSai(b) / Math.sqrt(dx * dy);
}

/** P(Y = y_j | X = x_i) với i là chỉ số hàng. */
export function dieuKienYTheoX(b: BangDongThoi, i: number): number[] {
  const s = b.p[i].reduce((u, v) => u + v, 0);
  return s > 0 ? b.p[i].map((v) => v / s) : b.p[i].map(() => NaN);
}

/** Bảng phân phối của Z = X + Y. */
export function phanPhoiTong(b: BangDongThoi): BangPhanPhoi {
  const m = new Map<number, number>();
  b.p.forEach((h, i) => h.forEach((v, j) => m.set(b.x[i] + b.y[j], (m.get(b.x[i] + b.y[j]) ?? 0) + v)));
  const x = [...m.keys()].sort((u, v) => u - v);
  return { x, p: x.map((v) => m.get(v)!) };
}

/** n điểm (X, Y) chuẩn tắc hai chiều với hệ số tương quan ρ: Y = ρX + √(1 − ρ²)·Z. */
export function mauChuanHaiChieu(seed: number, rho: number, n: number): [number, number][] {
  const rng = createRng(seed);
  const c = Math.sqrt(Math.max(0, 1 - rho * rho));
  return Array.from({ length: n }, (): [number, number] => {
    const x = sampleNormal(rng);
    const z = sampleNormal(rng);
    return [x, rho * x + c * z];
  });
}

/** Hệ số tương quan mẫu Pearson. */
export function tuongQuanMau(d: [number, number][]): number {
  const n = d.length;
  const mx = d.reduce((s, [x]) => s + x, 0) / n;
  const my = d.reduce((s, [, y]) => s + y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of d) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}
