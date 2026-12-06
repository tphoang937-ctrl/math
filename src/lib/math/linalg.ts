/** Ma trận 2×2 [[a, b], [c, d]] lưu dạng [a, b, c, d] (theo hàng). */
export type Mat2 = [number, number, number, number];
export type Vec2 = [number, number];

export const I2: Mat2 = [1, 0, 0, 1];

export function apply(m: Mat2, v: Vec2): Vec2 {
  return [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]];
}

export function det(m: Mat2): number {
  return m[0] * m[3] - m[1] * m[2];
}

export function mul(p: Mat2, q: Mat2): Mat2 {
  return [
    p[0] * q[0] + p[1] * q[2],
    p[0] * q[1] + p[1] * q[3],
    p[2] * q[0] + p[3] * q[2],
    p[2] * q[1] + p[3] * q[3],
  ];
}

/** Nội suy (1−t)I + tA, dùng cho hoạt ảnh biến dạng từ từ. */
export function lerpFromIdentity(m: Mat2, t: number): Mat2 {
  return [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];
}

export interface Eigen2 {
  /** trị riêng thực (0, 1 hoặc 2 giá trị; trùng nhau thì lặp) */
  values: number[];
  /** vectơ riêng đơn vị tương ứng (có thể ít hơn values nếu ma trận khuyết) */
  vectors: Vec2[];
}

/** Trị riêng thực và vectơ riêng của ma trận 2×2. */
export function eigen2(m: Mat2): Eigen2 {
  const [a, b, c, d] = m;
  const tr = a + d;
  const disc = tr * tr - 4 * det(m);
  const eps = 1e-12;
  if (disc < -eps) return { values: [], vectors: [] };
  const s = Math.sqrt(Math.max(0, disc));
  const lambdas = s < 1e-9 ? [tr / 2] : [(tr + s) / 2, (tr - s) / 2];
  const values: number[] = [];
  const vectors: Vec2[] = [];
  for (const l of lambdas) {
    // (A − λI)v = 0
    const r1: Vec2 = [a - l, b];
    const r2: Vec2 = [c, d - l];
    const row = Math.hypot(...r1) > Math.hypot(...r2) ? r1 : r2;
    if (Math.hypot(...row) < 1e-9) {
      // A = λI: mọi vectơ đều là vectơ riêng
      values.push(l, l);
      vectors.push([1, 0], [0, 1]);
      continue;
    }
    const v: Vec2 = [-row[1], row[0]];
    const n = Math.hypot(...v);
    values.push(l);
    vectors.push([v[0] / n, v[1] / n]);
  }
  return { values, vectors };
}
