/** Biến ngẫu nhiên liên tục: tích phân số, phân vị, các mật độ dựng sẵn cho minh hoạ, dòng Poisson. */
import { normalCdf, normalPdf } from './phan-phoi';
import { createRng, sampleExp } from './ngau-nhien';

/** Tích phân Simpson hợp với n khoảng (n chẵn). */
export function simpson(f: (x: number) => number, a: number, b: number, n = 2000): number {
  if (a === b) return 0;
  if (a > b) return -simpson(f, b, a, n);
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let s = f(a) + f(b);
  for (let i = 1; i < m; i++) s += (i % 2 === 1 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

/** x trong [lo; hi] với F(x) = p (F không giảm), chia đôi tới sai số 1e-12. */
export function phanVi(F: (x: number) => number, p: number, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let i = 0; i < 200 && b - a > 1e-12; i++) {
    const m = (a + b) / 2;
    if (F(m) < p) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

export function kyVongLienTuc(f: (x: number) => number, lo: number, hi: number): number {
  return simpson((x) => x * f(x), lo, hi, 4000);
}

export function phuongSaiLienTuc(f: (x: number) => number, lo: number, hi: number): number {
  const m = kyVongLienTuc(f, lo, hi);
  return simpson((x) => (x - m) * (x - m) * f(x), lo, hi, 4000);
}

export interface MatDo {
  ten: string;
  /** công thức hiển thị (văn bản thường) */
  cong_thuc: string;
  f: (x: number) => number;
  F: (x: number) => number;
  /** khoảng vẽ / khoảng chứa gần hết xác suất */
  lo: number;
  hi: number;
  kyVong: number;
  phuongSai: number;
}

const trong = (x: number, a: number, b: number) => x >= a && x <= b;

export const MAT_DO: Record<'tam-giac' | 'tuyen-tinh' | 'parabol' | 'mu' | 'chuan', MatDo> = {
  'tam-giac': {
    ten: 'Tam giác trên [0; 2]',
    cong_thuc: 'f(x) = x trên [0; 1], 2 − x trên [1; 2]',
    f: (x) => (trong(x, 0, 1) ? x : trong(x, 1, 2) ? 2 - x : 0),
    F: (x) => (x <= 0 ? 0 : x <= 1 ? (x * x) / 2 : x <= 2 ? 1 - ((2 - x) * (2 - x)) / 2 : 1),
    lo: 0,
    hi: 2,
    kyVong: 1,
    phuongSai: 1 / 6,
  },
  'tuyen-tinh': {
    ten: 'Tuyến tính trên [0; 1]',
    cong_thuc: 'f(x) = 2x trên [0; 1]',
    f: (x) => (trong(x, 0, 1) ? 2 * x : 0),
    F: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x),
    lo: 0,
    hi: 1,
    kyVong: 2 / 3,
    phuongSai: 1 / 18,
  },
  parabol: {
    ten: 'Parabol trên [0; 1]',
    cong_thuc: 'f(x) = 6x(1 − x) trên [0; 1]',
    f: (x) => (trong(x, 0, 1) ? 6 * x * (1 - x) : 0),
    F: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 3 * x * x - 2 * x * x * x),
    lo: 0,
    hi: 1,
    kyVong: 0.5,
    phuongSai: 0.05,
  },
  mu: {
    ten: 'Mũ với λ = 1',
    cong_thuc: 'f(x) = e^(−x) với x ≥ 0',
    f: (x) => (x >= 0 ? Math.exp(-x) : 0),
    F: (x) => (x <= 0 ? 0 : 1 - Math.exp(-x)),
    lo: 0,
    hi: 20,
    kyVong: 1,
    phuongSai: 1,
  },
  chuan: {
    ten: 'Chuẩn tắc N(0; 1)',
    cong_thuc: 'f(x) = e^(−x²/2) / √(2π)',
    f: (x) => normalPdf(x),
    F: (x) => normalCdf(x),
    lo: -8,
    hi: 8,
    kyVong: 0,
    phuongSai: 1,
  },
};

/** Các thời điểm xảy ra biến cố của dòng Poisson cường độ λ trên [0; T] (khoảng cách giữa hai lần ~ Exp(λ)). */
export function poissonProcess(seed: number, lambda: number, T: number): number[] {
  const rng = createRng(seed);
  const out: number[] = [];
  let t = sampleExp(rng, lambda);
  while (t <= T) {
    out.push(t);
    t += sampleExp(rng, lambda);
  }
  return out;
}
