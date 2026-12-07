/**
 * Đạo hàm số và tích phân số (chương 5 Giải tích số): hình thang, Simpson, Simpson 3/8, tích phân bảng,
 * Romberg, Gauss–Legendre, sai phân. Test: tests/unit/giai-tich-so/tich-phan-so.test.ts
 */
type Ham = (x: number) => number;

const luoi = (f: Ham, a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => f(i === n ? b : a + ((b - a) * i) / n));

/** Hình thang tổng quát với bảng giá trị cách đều bước h: h[(y₀ + yₙ)/2 + y₁ + … + yₙ₋₁]. */
export function hinhThangBang(ys: number[], h: number): number {
  const n = ys.length - 1;
  let s = (ys[0]! + ys[n]!) / 2;
  for (let i = 1; i < n; i++) s += ys[i]!;
  return h * s;
}

/** Simpson tổng quát với bảng cách đều (số đoạn chẵn): h/3[y₀ + yₙ + 4(y lẻ) + 2(y chẵn trong)]. */
export function simpsonBang(ys: number[], h: number): number {
  const n = ys.length - 1;
  if (n % 2 !== 0 || n < 2) throw new Error('Công thức Simpson cần số đoạn chia chẵn');
  let s = ys[0]! + ys[n]!;
  for (let i = 1; i < n; i++) s += (i % 2 === 1 ? 4 : 2) * ys[i]!;
  return (h / 3) * s;
}

export function hinhThang(f: Ham, a: number, b: number, n: number): number {
  return hinhThangBang(luoi(f, a, b, n), (b - a) / n);
}

export function simpson(f: Ham, a: number, b: number, n: number): number {
  if (n % 2 !== 0) throw new Error('Công thức Simpson cần số đoạn chia chẵn');
  return simpsonBang(luoi(f, a, b, n), (b - a) / n);
}

/** Simpson 3/8 tổng quát (n chia hết cho 3): 3h/8[y₀ + yₙ + 3(yᵢ, i không chia hết cho 3) + 2(yᵢ, i chia hết cho 3)]. */
export function simpson38(f: Ham, a: number, b: number, n: number): number {
  if (n % 3 !== 0) throw new Error('Công thức Simpson 3/8 cần số đoạn chia hết cho 3');
  const ys = luoi(f, a, b, n);
  const h = (b - a) / n;
  let s = ys[0]! + ys[n]!;
  for (let i = 1; i < n; i++) s += (i % 3 === 0 ? 2 : 3) * ys[i]!;
  return ((3 * h) / 8) * s;
}

/**
 * Bảng Romberg m hàng: R[k][0] = hình thang với 2ᵏ đoạn, R[k][j] = R[k][j−1] + (R[k][j−1] − R[k−1][j−1])/(4ʲ − 1).
 */
export function bangRomberg(f: Ham, a: number, b: number, m: number): number[][] {
  const R: number[][] = [];
  let T = ((b - a) / 2) * (f(a) + f(b));
  for (let k = 0; k < m; k++) {
    if (k > 0) {
      const n = 2 ** k;
      const h = (b - a) / n;
      let s = 0;
      for (let i = 1; i < n; i += 2) s += f(a + i * h);
      T = T / 2 + h * s;
    }
    const hang = [T];
    for (let j = 1; j <= k; j++) hang.push(hang[j - 1]! + (hang[j - 1]! - R[k - 1]![j - 1]!) / (4 ** j - 1));
    R.push(hang);
  }
  return R;
}

const GAUSS: Record<number, [number[], number[]]> = {
  1: [[0], [2]],
  2: [[-0.5773502691896257, 0.5773502691896257], [1, 1]],
  3: [[-0.7745966692414834, 0, 0.7745966692414834], [5 / 9, 8 / 9, 5 / 9]],
  4: [
    [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526],
    [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538],
  ],
  5: [
    [-0.906179845938664, -0.5384693101056831, 0, 0.5384693101056831, 0.906179845938664],
    [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891],
  ],
};

/** Nút (tăng dần) và trọng số Gauss–Legendre n điểm trên [−1; 1], n = 1, …, 5. */
export function nutGauss(n: number): { x: number[]; w: number[] } {
  const g = GAUSS[n];
  if (!g) throw new Error('Chỉ có bảng nút Gauss–Legendre cho n = 1, …, 5');
  return { x: g[0], w: g[1] };
}

/** ∫ₐᵇ f ≈ (b − a)/2 Σ wᵢ f((a + b)/2 + (b − a)/2·tᵢ). */
export function gaussLegendre(f: Ham, a: number, b: number, n: number): number {
  const { x, w } = nutGauss(n);
  const c = (a + b) / 2;
  const r = (b - a) / 2;
  return r * x.reduce((s, t, i) => s + w[i]! * f(c + r * t), 0);
}

export const saiPhanTien = (f: Ham, x: number, h: number) => (f(x + h) - f(x)) / h;
export const saiPhanLui = (f: Ham, x: number, h: number) => (f(x) - f(x - h)) / h;
export const saiPhanTrungTam = (f: Ham, x: number, h: number) => (f(x + h) - f(x - h)) / (2 * h);
export const saiPhanCapHai = (f: Ham, x: number, h: number) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

/** Bậc hội tụ ước lượng từ sai số e₁ (bước h) và e₂ (bước h/2): log₂(e₁/e₂). */
export function bacHoiTu(e1: number, e2: number): number {
  return Math.log2(e1 / e2);
}
