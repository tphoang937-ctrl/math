import { Polygon } from '../core';

type F = (x: number) => number;

/**
 * Tô miền có dấu giữa đồ thị f và trục hoành trên [a; b] (a, b theo thứ tự bất kỳ):
 * phần f > 0 tô màu "tốt", phần f < 0 tô màu "xấu". Dùng bên trong <Plot>.
 */
export function VungCoDau({ f, a, b, yMin, yMax, n = 240 }: { f: F; a: number; b: number; yMin: number; yMax: number; n?: number }) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (hi - lo < 1e-12) return null;
  const kep = (v: number) => (Number.isFinite(v) ? Math.min(Math.max(v, yMin), yMax) : v > 0 ? yMax : yMin);
  const duong: [number, number][] = [[lo, 0]];
  const am: [number, number][] = [[lo, 0]];
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n;
    const y = kep(f(x));
    duong.push([x, Math.max(y, 0)]);
    am.push([x, Math.min(y, 0)]);
  }
  duong.push([hi, 0]);
  am.push([hi, 0]);
  return (
    <>
      <Polygon points={duong} tone="tot" />
      <Polygon points={am} tone="xau" />
    </>
  );
}

/** Số gần 0 (sai số làm tròn) hiển thị thành 0. */
export const gon = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v);
