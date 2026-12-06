export type RiemannMethod = 'trai' | 'phai' | 'giua';

export interface RiemannRect {
  x0: number;
  x1: number;
  /** điểm đại diện ξ_i */
  xi: number;
  /** chiều cao f(ξ_i) */
  h: number;
}

/** Các hình chữ nhật của tổng Riemann với phân hoạch đều n đoạn. */
export function riemannRects(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number,
  method: RiemannMethod,
): RiemannRect[] {
  const dx = (b - a) / n;
  const rects: RiemannRect[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = a + i * dx;
    const x1 = x0 + dx;
    const xi = method === 'trai' ? x0 : method === 'phai' ? x1 : (x0 + x1) / 2;
    rects.push({ x0, x1, xi, h: f(xi) });
  }
  return rects;
}

/** S_n = Σ f(ξ_i) Δx */
export function riemannSum(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number,
  method: RiemannMethod,
): number {
  return riemannRects(f, a, b, n, method).reduce((s, r) => s + r.h * (r.x1 - r.x0), 0);
}

/** Tích phân số bằng công thức Simpson (n chẵn), dùng để đối chiếu. */
export function simpson(f: (x: number) => number, a: number, b: number, n = 1000): number {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Tỉ sai phân (f(x0+h) − f(x0)) / h: hệ số góc cát tuyến. */
export function differenceQuotient(f: (x: number) => number, x0: number, h: number): number {
  return (f(x0 + h) - f(x0)) / h;
}

/**
 * Đạo hàm số bằng sai phân trung tâm. Trả về NaN nếu hai đạo hàm một phía
 * (ước lượng) lệch nhau rõ rệt, tức hàm (có lẽ) không khả vi tại x0.
 */
export function numericDerivative(f: (x: number) => number, x0: number, h = 1e-5): number {
  const left = (f(x0) - f(x0 - h)) / h;
  const right = (f(x0 + h) - f(x0)) / h;
  if (!Number.isFinite(left) || !Number.isFinite(right)) return NaN;
  if (Math.abs(left - right) > 1e-2 * Math.max(1, Math.abs(left), Math.abs(right))) return NaN;
  return (f(x0 + h) - f(x0 - h)) / (2 * h);
}
