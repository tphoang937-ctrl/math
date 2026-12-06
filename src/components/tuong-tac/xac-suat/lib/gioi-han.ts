/** Chương Các định lý giới hạn: bất đẳng thức Chebyshev, luật số lớn, các dạng hội tụ. */
import { createRng, sampleNormal, sampleExp, sampleBinomial, type Rng } from './ngau-nhien';
import { normalCdf, normalPdf, binomialPmf } from './phan-phoi';

export interface PhanPhoiDuoi {
  ten: string;
  mu: number;
  sigma: number;
  /** P(|X − μ| ≥ kσ), tính chính xác */
  duoi: (k: number) => number;
  /** rời rạc: các giá trị và xác suất; liên tục: mật độ và khoảng vẽ */
  roiRac?: { x: number[]; p: number[] };
  matDo?: { f: (x: number) => number; lo: number; hi: number };
  sinh: (rng: Rng) => number;
}

const S12 = 1 / Math.sqrt(12);
const BIN_X = Array.from({ length: 11 }, (_, i) => i);
const BIN_P = BIN_X.map((k) => binomialPmf(k, 10, 0.3));
const duoiRoiRac = (x: number[], p: number[], mu: number, r: number) =>
  x.reduce((s, v, i) => (Math.abs(v - mu) >= r - 1e-12 ? s + p[i] : s), 0);

export const PHAN_PHOI_DUOI: Record<'deu' | 'mu' | 'chuan' | 'nhi-thuc' | 'ba-diem', PhanPhoiDuoi> = {
  deu: {
    ten: 'Đều U[0; 1]',
    mu: 0.5,
    sigma: S12,
    duoi: (k) => Math.max(0, 1 - 2 * k * S12),
    matDo: { f: (x) => (x >= 0 && x <= 1 ? 1 : 0), lo: -0.6, hi: 1.6 },
    sinh: (rng) => rng(),
  },
  mu: {
    ten: 'Mũ Exp(1)',
    mu: 1,
    sigma: 1,
    duoi: (k) => Math.exp(-(1 + k)) + (k < 1 ? 1 - Math.exp(-(1 - k)) : 0),
    matDo: { f: (x) => (x >= 0 ? Math.exp(-x) : 0), lo: -1, hi: 6 },
    sinh: (rng) => sampleExp(rng, 1),
  },
  chuan: {
    ten: 'Chuẩn N(0; 1)',
    mu: 0,
    sigma: 1,
    duoi: (k) => 2 * (1 - normalCdf(k)),
    matDo: { f: (x) => normalPdf(x), lo: -4.5, hi: 4.5 },
    sinh: (rng) => sampleNormal(rng),
  },
  'nhi-thuc': {
    ten: 'Nhị thức B(10; 0,3)',
    mu: 3,
    sigma: Math.sqrt(2.1),
    duoi: (k) => duoiRoiRac(BIN_X, BIN_P, 3, k * Math.sqrt(2.1)),
    roiRac: { x: BIN_X, p: BIN_P },
    sinh: (rng) => sampleBinomial(rng, 10, 0.3),
  },
  'ba-diem': {
    ten: 'Ba điểm −2; 0; 2 (xác suất 1/8; 3/4; 1/8)',
    mu: 0,
    sigma: 1,
    duoi: (k) => duoiRoiRac([-2, 0, 2], [0.125, 0.75, 0.125], 0, k),
    roiRac: { x: [-2, 0, 2], p: [0.125, 0.75, 0.125] },
    sinh: (rng) => {
      const u = rng();
      return u < 0.125 ? -2 : u < 0.25 ? 2 : 0;
    },
  },
};

export type LoaiDuoi = keyof typeof PHAN_PHOI_DUOI;

/** Cận Chebyshev cho P(|X − μ| ≥ kσ). */
export const canChebyshev = (k: number) => Math.min(1, 1 / (k * k));

/** m quỹ đạo, mỗi quỹ đạo là dãy trung bình mẫu X̄_1, …, X̄_n của các quan sát độc lập. */
export function quyDaoTrungBinh(seed: number, loai: LoaiDuoi, n: number, m: number): number[][] {
  const rng = createRng(seed);
  const d = PHAN_PHOI_DUOI[loai];
  return Array.from({ length: m }, () => {
    const out = new Array<number>(n);
    let s = 0;
    for (let i = 0; i < n; i++) {
      s += d.sinh(rng);
      out[i] = s / (i + 1);
    }
    return out;
  });
}

/** Tỉ lệ quỹ đạo có |X̄_n − μ| ≥ ε tại thời điểm n (n tính từ 1). */
export function tiLeNgoaiDai(q: number[][], mu: number, eps: number, n: number): number {
  return q.filter((d) => Math.abs(d[n - 1] - mu) >= eps).length / q.length;
}

/** Cửa sổ trượt: n = 2^k + j (0 ≤ j < 2^k) ứng với khoảng [j/2^k; (j + 1)/2^k]. */
export function cuaSo(n: number): [number, number] {
  const k = Math.floor(Math.log2(n) + 1e-12);
  const j = n - 2 ** k;
  return [j / 2 ** k, (j + 1) / 2 ** k];
}

/** X_n(ω) = 1 nếu ω thuộc cửa sổ thứ n (nửa mở [a; b), riêng cửa sổ cuối tầng lấy cả ω = 1). */
export function giaTriCuaSo(n: number, w: number): 0 | 1 {
  const [a, b] = cuaSo(n);
  return w >= a && (w < b || (b === 1 && w === 1)) ? 1 : 0;
}

/** E|X_n|^p với X_n = ±n^a, mỗi phía xác suất 1/(2n^b), còn lại bằng 0: bằng n^(ap − b). */
export function momentLuyThua(a: number, b: number, p: number, n: number): number {
  return n ** (a * p - b);
}
