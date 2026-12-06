/**
 * Giả thuyết dạng "∀n ≥ n0: P(n)" để thử tìm phản ví dụ: nhiều trường hợp đúng không chứng minh được
 * mệnh đề, một phản ví dụ là đủ bác bỏ.
 */

export function isPrime(n: number): boolean {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

export function smallestFactor(n: number): number {
  if (n % 2 === 0) return 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return d;
  return n;
}

const tach = (m: number) => {
  const d = smallestFactor(m);
  return d === m ? `${m} là số nguyên tố` : `${m} = ${d} · ${m / d}`;
};

export type GiaThuyet = {
  id: string;
  ten: string;
  /** phát biểu LaTeX */
  tex: string;
  n0: number;
  /** giới hạn quét hợp lý (tránh tràn số) */
  max: number;
  test: (n: number) => boolean;
  chiTiet: (n: number) => string;
  /** mệnh đề thực sự đúng / sai / chưa ai biết */
  thucTe: 'dung' | 'sai' | 'chua-biet';
};

export const GIA_THUYET: GiaThuyet[] = [
  {
    id: 'euler',
    ten: 'n² + n + 41 luôn là số nguyên tố',
    tex: '\\forall n \\in \\mathbb N:\\ n^2 + n + 41 \\text{ là số nguyên tố}',
    n0: 0,
    max: 1000,
    test: (n) => isPrime(n * n + n + 41),
    chiTiet: (n) => `n = ${n}: ${tach(n * n + n + 41)}`,
    thucTe: 'sai',
  },
  {
    id: 'mu-hai',
    ten: '2ⁿ > n² với mọi n ≥ 1',
    tex: '\\forall n \\ge 1:\\ 2^n > n^2',
    n0: 1,
    max: 50,
    test: (n) => 2 ** n > n * n,
    chiTiet: (n) => `n = ${n}: 2^${n} = ${2 ** n}, n² = ${n * n}`,
    thucTe: 'sai',
  },
  {
    id: 'mersenne',
    ten: '2ᵖ − 1 nguyên tố khi p nguyên tố',
    tex: '\\forall p \\text{ nguyên tố}:\\ 2^p - 1 \\text{ là số nguyên tố}',
    n0: 2,
    max: 31,
    test: (p) => !isPrime(p) || isPrime(2 ** p - 1),
    chiTiet: (p) => (isPrime(p) ? `p = ${p}: ${tach(2 ** p - 1)}` : `p = ${p} không nguyên tố (không cần xét)`),
    thucTe: 'sai',
  },
  {
    id: 'fermat',
    ten: 'Số Fermat 2^(2ⁿ) + 1 luôn nguyên tố',
    tex: '\\forall n \\in \\mathbb N:\\ 2^{2^n} + 1 \\text{ là số nguyên tố}',
    n0: 0,
    max: 5,
    test: (n) => isPrime(2 ** (2 ** n) + 1),
    chiTiet: (n) => `n = ${n}: ${tach(2 ** (2 ** n) + 1)}`,
    thucTe: 'sai',
  },
  {
    id: 'tong-le',
    ten: '1 + 3 + … + (2n − 1) = n²',
    tex: '\\forall n \\ge 1:\\ 1 + 3 + \\dots + (2n - 1) = n^2',
    n0: 1,
    max: 5000,
    test: (n) => {
      let s = 0;
      for (let i = 1; i <= n; i++) s += 2 * i - 1;
      return s === n * n;
    },
    chiTiet: (n) => `n = ${n}: tổng = ${n * n} = ${n}²`,
    thucTe: 'dung',
  },
  {
    id: 'goldbach',
    ten: 'Mọi số chẵn > 2 là tổng hai số nguyên tố (Goldbach)',
    tex: '\\forall n \\ge 2:\\ 2n = p + q \\text{ với } p, q \\text{ nguyên tố}',
    n0: 2,
    max: 5000,
    test: (n) => goldbach(2 * n) !== null,
    chiTiet: (n) => {
      const p = goldbach(2 * n);
      return p === null ? `${2 * n}: không tách được` : `${2 * n} = ${p} + ${2 * n - p}`;
    },
    thucTe: 'chua-biet',
  },
];

function goldbach(m: number): number | null {
  for (let p = 2; p <= m / 2; p++) if (isPrime(p) && isPrime(m - p)) return p;
  return null;
}

/** Phản ví dụ nhỏ nhất trong [n0; max], hoặc null nếu không có. */
export function firstCounterexample(g: GiaThuyet, max: number): number | null {
  for (let n = g.n0; n <= Math.min(max, g.max); n++) if (!g.test(n)) return n;
  return null;
}
