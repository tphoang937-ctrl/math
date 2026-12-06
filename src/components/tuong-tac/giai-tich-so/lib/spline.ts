/**
 * Spline bậc ba nội suy theo mômen Mᵢ = s''(xᵢ) (chương 4 Giải tích số).
 * Test: tests/unit/giai-tich-so/spline.test.ts
 */

/**
 * Giải hệ ba đường chéo bằng thuật toán Thomas (khử Gauss không chọn trụ, đúng cho ma trận chéo trội).
 * a: đường chéo dưới (a[0] bỏ qua), b: đường chéo chính, c: đường chéo trên (c[n−1] bỏ qua), d: vế phải.
 */
export function giaiBaDuongCheo(a: number[], b: number[], c: number[], d: number[]): number[] {
  const n = b.length;
  const cp = new Array<number>(n).fill(0);
  const dp = new Array<number>(n).fill(0);
  cp[0] = c[0]! / b[0]!;
  dp[0] = d[0]! / b[0]!;
  for (let i = 1; i < n; i++) {
    const m = b[i]! - a[i]! * cp[i - 1]!;
    cp[i] = c[i]! / m;
    dp[i] = (d[i]! - a[i]! * dp[i - 1]!) / m;
  }
  const x = new Array<number>(n).fill(0);
  x[n - 1] = dp[n - 1]!;
  for (let i = n - 2; i >= 0; i--) x[i] = dp[i]! - cp[i]! * x[i + 1]!;
  return x;
}

export interface Spline {
  xs: number[];
  ys: number[];
  /** mômen Mᵢ = s''(xᵢ) */
  M: number[];
}

/**
 * Spline bậc ba qua (xᵢ; yᵢ) (xᵢ tăng ngặt). Mặc định spline tự nhiên (M₀ = Mₙ = 0);
 * `kep: [s'(a), s'(b)]` cho spline kẹp.
 * Phương trình mômen: hᵢ₋₁Mᵢ₋₁ + 2(hᵢ₋₁ + hᵢ)Mᵢ + hᵢMᵢ₊₁ = 6(dᵢ − dᵢ₋₁), dᵢ = (yᵢ₊₁ − yᵢ)/hᵢ.
 */
export function splineBacBa(xs: number[], ys: number[], tuyChon: { kep?: [number, number] } = {}): Spline {
  const n = xs.length - 1;
  const h = xs.slice(1).map((x, i) => x - xs[i]!);
  const d = h.map((hi, i) => (ys[i + 1]! - ys[i]!) / hi);
  if (tuyChon.kep) {
    const [da, db] = tuyChon.kep;
    const a = [0];
    const b = [2 * h[0]!];
    const c = [h[0]!];
    const r = [6 * (d[0]! - da)];
    for (let i = 1; i < n; i++) {
      a.push(h[i - 1]!);
      b.push(2 * (h[i - 1]! + h[i]!));
      c.push(h[i]!);
      r.push(6 * (d[i]! - d[i - 1]!));
    }
    a.push(h[n - 1]!);
    b.push(2 * h[n - 1]!);
    c.push(0);
    r.push(6 * (db - d[n - 1]!));
    return { xs, ys, M: giaiBaDuongCheo(a, b, c, r) };
  }
  if (n < 2) return { xs, ys, M: new Array<number>(n + 1).fill(0) };
  const a: number[] = [];
  const b: number[] = [];
  const c: number[] = [];
  const r: number[] = [];
  for (let i = 1; i < n; i++) {
    a.push(h[i - 1]!);
    b.push(2 * (h[i - 1]! + h[i]!));
    c.push(h[i]!);
    r.push(6 * (d[i]! - d[i - 1]!));
  }
  a[0] = 0;
  c[n - 2] = 0;
  return { xs, ys, M: [0, ...giaiBaDuongCheo(a, b, c, r), 0] };
}

/** Giá trị s(x); ngoài [x₀; xₙ] dùng đa thức của đoạn đầu / cuối. */
export function giaTriSpline(s: Spline, x: number): number {
  const { xs, ys, M } = s;
  const n = xs.length - 1;
  let i = 0;
  while (i < n - 1 && x > xs[i + 1]!) i++;
  const h = xs[i + 1]! - xs[i]!;
  const A = xs[i + 1]! - x;
  const B = x - xs[i]!;
  return (M[i]! * A ** 3 + M[i + 1]! * B ** 3) / (6 * h) + (ys[i]! / h - (M[i]! * h) / 6) * A + (ys[i + 1]! / h - (M[i + 1]! * h) / 6) * B;
}
