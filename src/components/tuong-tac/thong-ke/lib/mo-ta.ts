/**
 * Đặc trưng mẫu theo đúng công thức SPSS in trong bảng Descriptives / Explore:
 * phương sai chia n − 1, phân vị kiểu "weighted average" (vị trí (n + 1)p),
 * độ lệch G1, độ nhọn G2 và sai số chuẩn của chúng.
 * Test: tests/unit/thong-ke/mo-ta.test.ts.
 */

const tang = (xs: number[]) => [...xs].sort((a, b) => a - b);

export function trungBinh(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

/** S² = Σ(xᵢ − x̄)² / (n − 1) */
export function phuongSaiMau(xs: number[]): number {
  const m = trungBinh(xs);
  return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
}

export function doLechChuan(xs: number[]): number {
  return Math.sqrt(phuongSaiMau(xs));
}

/** SE = S / √n */
export function saiSoChuan(s: number, n: number): number {
  return s / Math.sqrt(n);
}

export function trungVi(xs: number[]): number {
  const a = tang(xs);
  const n = a.length;
  return n % 2 ? a[(n - 1) / 2]! : (a[n / 2 - 1]! + a[n / 2]!) / 2;
}

/** Các giá trị có tần số lớn nhất, tăng dần (SPSS chỉ in giá trị nhỏ nhất kèm chú thích). */
export function mot(xs: number[]): number[] {
  const dem = new Map<number, number>();
  for (const x of xs) dem.set(x, (dem.get(x) ?? 0) + 1);
  const max = Math.max(...dem.values());
  return [...dem.entries()].filter(([, c]) => c === max).map(([v]) => v).sort((a, b) => a - b);
}

/** Phân vị mức p theo cách của SPSS: vị trí w = (n + 1)p, nội suy giữa hai giá trị kề. */
export function phanVi(xs: number[], p: number): number {
  const a = tang(xs);
  const n = a.length;
  const w = (n + 1) * p;
  if (w <= 1) return a[0]!;
  if (w >= n) return a[n - 1]!;
  const k = Math.floor(w);
  return a[k - 1]! + (w - k) * (a[k]! - a[k - 1]!);
}

/** CV = S / x̄ */
export function heSoBienThien(xs: number[]): number {
  return doLechChuan(xs) / trungBinh(xs);
}

const zMu = (xs: number[], k: number) => {
  const m = trungBinh(xs);
  const s = doLechChuan(xs);
  return xs.reduce((t, x) => t + ((x - m) / s) ** k, 0);
};

/** Độ lệch (Skewness) G1 = n / ((n − 1)(n − 2)) · Σ zᵢ³ */
export function doLech(xs: number[]): number {
  const n = xs.length;
  return (n / ((n - 1) * (n - 2))) * zMu(xs, 3);
}

/** Độ nhọn (Kurtosis, đã trừ 3) G2 = n(n + 1)/((n − 1)(n − 2)(n − 3)) Σ zᵢ⁴ − 3(n − 1)²/((n − 2)(n − 3)) */
export function doNhon(xs: number[]): number {
  const n = xs.length;
  return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * zMu(xs, 4) - (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
}

export function seDoLech(n: number): number {
  return Math.sqrt((6 * n * (n - 1)) / ((n - 2) * (n + 1) * (n + 3)));
}

export function seDoNhon(n: number): number {
  return 2 * seDoLech(n) * Math.sqrt((n * n - 1) / ((n - 3) * (n + 5)));
}

export interface HopRau {
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  raoDuoi: number;
  raoTren: number;
  /** đầu râu: giá trị nhỏ nhất / lớn nhất còn nằm trong rào */
  rauDuoi: number;
  rauTren: number;
  ngoaiLai: number[];
}

/** Số liệu cho biểu đồ hộp: rào Q1 − 1,5·IQR và Q3 + 1,5·IQR. */
export function hopRau(xs: number[]): HopRau {
  const q1 = phanVi(xs, 0.25);
  const q3 = phanVi(xs, 0.75);
  const iqr = q3 - q1;
  const raoDuoi = q1 - 1.5 * iqr;
  const raoTren = q3 + 1.5 * iqr;
  const trong = tang(xs).filter((x) => x >= raoDuoi && x <= raoTren);
  return {
    q1,
    q2: trungVi(xs),
    q3,
    iqr,
    raoDuoi,
    raoTren,
    rauDuoi: trong[0]!,
    rauTren: trong[trong.length - 1]!,
    ngoaiLai: tang(xs).filter((x) => x < raoDuoi || x > raoTren),
  };
}

export interface DongTanSo {
  gia_tri: number;
  tan_so: number;
  tan_suat: number;
  tich_luy: number;
}

export function bangTanSo(xs: number[]): DongTanSo[] {
  const dem = new Map<number, number>();
  for (const x of xs) dem.set(x, (dem.get(x) ?? 0) + 1);
  let tl = 0;
  return [...dem.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([gia_tri, tan_so]) => {
      tl += tan_so;
      return { gia_tri, tan_so, tan_suat: tan_so / xs.length, tich_luy: tl / xs.length };
    });
}

/** Các dòng của bảng Descriptives. */
export function moTa(xs: number[]) {
  const n = xs.length;
  const s = doLechChuan(xs);
  const a = tang(xs);
  const h = hopRau(xs);
  return {
    n,
    mean: trungBinh(xs),
    se: saiSoChuan(s, n),
    median: h.q2,
    variance: s * s,
    s,
    min: a[0]!,
    max: a[n - 1]!,
    khoang: a[n - 1]! - a[0]!,
    q1: h.q1,
    q3: h.q3,
    iqr: h.iqr,
    skewness: n > 2 ? doLech(xs) : NaN,
    kurtosis: n > 3 ? doNhon(xs) : NaN,
  };
}
