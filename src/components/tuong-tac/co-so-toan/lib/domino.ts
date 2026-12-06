/** Mô hình domino của quy nạp toán học và vài công thức mẫu để kiểm bằng số. */

/**
 * Quân thứ i (i = n0, n0 + 1, …) đổ khi bước cơ sở đúng và không có mắt xích k → k + 1 nào bị gãy với k < i.
 * @param brokenAt k sao cho bước "P(k) ⇒ P(k+1)" không thực hiện được; null nếu bước quy nạp đúng với mọi k.
 */
export function fallen(n: number, base: boolean, brokenAt: number | null, n0 = 1): boolean[] {
  const out: boolean[] = [];
  for (let i = n0; i < n0 + n; i++) out.push(base && (brokenAt === null || i <= brokenAt));
  return out;
}

export type CongThuc = { id: string; tex: string; n0: number; vt: (n: number) => number; vp: (n: number) => number; check: (n: number) => boolean };

const sum = (n: number, f: (i: number) => number, from = 1) => {
  let s = 0;
  for (let i = from; i <= n; i++) s += f(i);
  return s;
};

const eq = (id: string, tex: string, vt: (n: number) => number, vp: (n: number) => number, n0 = 1): CongThuc => ({
  id,
  tex,
  n0,
  vt,
  vp,
  check: (n) => vt(n) === vp(n),
});

export const CONG_THUC_QUY_NAP: CongThuc[] = [
  eq('tong-le', '1 + 3 + \\dots + (2n-1) = n^2', (n) => sum(n, (i) => 2 * i - 1), (n) => n * n),
  eq('tong-n', '1 + 2 + \\dots + n = \\dfrac{n(n+1)}{2}', (n) => sum(n, (i) => i), (n) => (n * (n + 1)) / 2),
  eq('tong-binh-phuong', '1^2 + 2^2 + \\dots + n^2 = \\dfrac{n(n+1)(2n+1)}{6}', (n) => sum(n, (i) => i * i), (n) => (n * (n + 1) * (2 * n + 1)) / 6),
  eq('tong-mu', '1 + 2 + 2^2 + \\dots + 2^{n-1} = 2^n - 1', (n) => sum(n, (i) => 2 ** (i - 1)), (n) => 2 ** n - 1),
  {
    id: 'bat-dang-thuc',
    tex: '2^n \\ge n + 1',
    n0: 0,
    vt: (n) => 2 ** n,
    vp: (n) => n + 1,
    check: (n) => 2 ** n >= n + 1,
  },
];
