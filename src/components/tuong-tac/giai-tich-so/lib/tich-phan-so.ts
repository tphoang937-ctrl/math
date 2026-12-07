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

/** Làm tròn x tới t chữ số có nghĩa (giả lập máy tính t chữ số). */
export function lamTron(x: number, t: number): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const mu = Math.floor(Math.log10(Math.abs(x))) - t + 1;
  const r = 10 ** -mu;
  return mu < 0 ? Math.round(x * r) / r : Math.round(x / 10 ** mu) * 10 ** mu;
}

/** Sai phân tiến ba điểm (−3f(x) + 4f(x + h) − f(x + 2h))/(2h), bậc 2. */
export const saiPhanTien3 = (f: Ham, x: number, h: number) => (-3 * f(x) + 4 * f(x + h) - f(x + 2 * h)) / (2 * h);

/** Sai phân trung tâm năm điểm (f(x − 2h) − 8f(x − h) + 8f(x + h) − f(x + 2h))/(12h), bậc 4. */
export const saiPhanTrungTam5 = (f: Ham, x: number, h: number) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);

/**
 * Bước h tối ưu khi mỗi giá trị f có sai số làm tròn ≤ ε:
 * tiến: tổng sai số ≤ M₂h/2 + 2ε/h, nhỏ nhất tại h* = 2√(ε/M₂);
 * trung tâm: ≤ M₃h²/6 + ε/h, nhỏ nhất tại h* = ∛(3ε/M₃).
 */
export function hToiUu(loai: 'tien' | 'trung-tam', eps: number, M: number): number {
  return loai === 'tien' ? 2 * Math.sqrt(eps / M) : Math.cbrt((3 * eps) / M);
}

/** Ngoại suy Richardson: A(h) = A + c·hᵖ + … thì A ≈ A(h/2) + (A(h/2) − A(h))/(2ᵖ − 1). */
export function richardson(Ah: number, Ah2: number, p: number): number {
  return Ah2 + (Ah2 - Ah) / (2 ** p - 1);
}

/** Số chữ số đúng theo sai số tương đối: ⌊−log₁₀(|x − I|/|I|)⌋, kẹp trong [0; 16]. */
export function soChuSoDung(x: number, I: number): number {
  const e = Math.abs(x - I) / Math.abs(I);
  if (e === 0) return 16;
  return Math.max(0, Math.min(16, Math.floor(-Math.log10(e))));
}

/** ∫₋₁¹ xᵏ dx */
const momen = (k: number) => (k % 2 === 1 ? 0 : 2 / (k + 1));

/** Trọng số của công thức nội suy với các nút cho trước trên [−1; 1]: giải Σ wᵢxᵢᵏ = ∫₋₁¹ xᵏ, k = 0, …, n − 1. */
export function trongSoNoiSuy(x: number[]): number[] {
  const n = x.length;
  const A = Array.from({ length: n }, (_, k) => [...x.map((t) => t ** k), momen(k)]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r]![c]!) > Math.abs(A[p]![c]!)) p = r;
    [A[c], A[p]] = [A[p]!, A[c]!];
    if (Math.abs(A[c]![c]!) < 1e-14) throw new Error('Các nút phải phân biệt');
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const m = A[r]![c]! / A[c]![c]!;
      for (let j = c; j <= n; j++) A[r]![j]! -= m * A[c]![j]!;
    }
  }
  return A.map((h, i) => h[n]! / h[i]!);
}

/** Độ chính xác đại số: bậc d lớn nhất để công thức Σ wᵢf(xᵢ) đúng cho 1, x, …, xᵈ trên [−1; 1]. */
export function bacChinhXac(x: number[], w: number[], toiDa = 15): number {
  for (let k = 0; k <= toiDa; k++) {
    const q = x.reduce((s, t, i) => s + w[i]! * t ** k, 0);
    if (Math.abs(q - momen(k)) > 1e-10) return k - 1;
  }
  return toiDa;
}

/** Giá trị tham chiếu cho minh hoạ: Gauss–Legendre 5 điểm trên m đoạn con (mặc định 200). */
export function tichPhanThamChieu(f: Ham, a: number, b: number, m = 200): number {
  const h = (b - a) / m;
  let s = 0;
  for (let i = 0; i < m; i++) s += gaussLegendre(f, a + i * h, a + (i + 1) * h, 5);
  return s;
}
