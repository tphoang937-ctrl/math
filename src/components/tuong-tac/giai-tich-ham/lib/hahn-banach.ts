/**
 * Mở rộng Hahn–Banach trong R² với chuẩn p: M = span{d}, d = (cos α, sin α); phiếm hàm f(t·u) = t trên M,
 * u = d/‖d‖_p nên ‖f‖ = 1. Mọi mở rộng tuyến tính có dạng F(x) = ⟨w, x⟩ với w = w₀ + s·n (n ⊥ d), và ‖F‖ = ‖w‖_q.
 */
import { chuanP } from "./chuan";

/** Số mũ liên hợp q: 1/p + 1/q = 1. */
export const soMuLienHop = (p: number) =>
  p === 1 ? Infinity : p === Infinity ? 1 : p / (p - 1);

export function moRong(
  alpha: number,
  p: number,
  s: number,
): { u: [number, number]; w: [number, number] } {
  const d: [number, number] = [Math.cos(alpha), Math.sin(alpha)];
  const r = chuanP(d, p);
  const u: [number, number] = [d[0] / r, d[1] / r];
  const u2 = u[0] ** 2 + u[1] ** 2;
  const n: [number, number] = [-d[1], d[0]];
  return { u, w: [u[0] / u2 + s * n[0], u[1] / u2 + s * n[1]] };
}

export const chuanMoRong = (alpha: number, p: number, s: number) =>
  chuanP(moRong(alpha, p, s).w, soMuLienHop(p));

/** s cho mở rộng có chuẩn nhỏ nhất (hàm lồi theo s: tìm kiếm tam phân). */
export function sToiUu(alpha: number, p: number): number {
  let lo = -10;
  let hi = 10;
  for (let k = 0; k < 200; k++) {
    const a = lo + (hi - lo) / 3;
    const b = hi - (hi - lo) / 3;
    if (chuanMoRong(alpha, p, a) <= chuanMoRong(alpha, p, b)) hi = b;
    else lo = a;
  }
  return (lo + hi) / 2;
}

/**
 * Đường {x : ⟨w, x⟩ = 1} có chứa cả một cạnh của hình cầu đơn vị không? Chỉ xảy ra với p = 1 (hình thoi)
 * và p = ∞ (hình vuông): khi ít nhất hai đỉnh nằm trên đường. Hình tròn (p = 2) không có cạnh.
 */
export function trungCanh(w: [number, number], p: number): boolean {
  const dinh: [number, number][] =
    p === 1
      ? [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ]
      : p === Infinity
        ? [
            [1, 1],
            [-1, 1],
            [-1, -1],
            [1, -1],
          ]
        : [];
  return (
    dinh.filter(([a, b]) => Math.abs(w[0] * a + w[1] * b - 1) < 1e-6).length >=
    2
  );
}
