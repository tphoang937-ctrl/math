/**
 * Kiểm định phi tham số theo hạng: Mann–Whitney (hai mẫu độc lập), Wilcoxon dấu hạng (mẫu cặp),
 * Kruskal–Wallis (k mẫu độc lập). Xấp xỉ chuẩn / khi bình phương có hiệu chỉnh trùng hạng như SPSS.
 * Test: tests/unit/thong-ke/dinh-tinh.test.ts.
 */
import { chi2Cdf } from '../../xac-suat/lib/phan-phoi';
import { pValue } from './kiem-dinh';

/** Hạng 1..n; các giá trị trùng nhận hạng trung bình. */
export function xepHang(xs: number[]): number[] {
  const idx = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const hang = new Array<number>(xs.length);
  let i = 0;
  while (i < idx.length) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1]![0] === idx[i]![0]) j++;
    const h = (i + j + 2) / 2;
    for (let k = i; k <= j; k++) hang[idx[k]![1]] = h;
    i = j + 1;
  }
  return hang;
}

/** Σ(t³ − t) trên các nhóm giá trị trùng. */
function tongTrung(xs: number[]): number {
  const dem = new Map<number, number>();
  for (const x of xs) dem.set(x, (dem.get(x) ?? 0) + 1);
  let s = 0;
  for (const t of dem.values()) s += t ** 3 - t;
  return s;
}

/** Mann–Whitney U: U là giá trị nhỏ hơn của U₁, U₂; W là tổng hạng của nhóm có cỡ nhỏ hơn (bằng nhau thì nhóm có U nhỏ). */
export function mannWhitney(a: number[], b: number[]) {
  const n1 = a.length;
  const n2 = b.length;
  const N = n1 + n2;
  const h = xepHang([...a, ...b]);
  const R1 = h.slice(0, n1).reduce((s, x) => s + x, 0);
  const R2 = h.slice(n1).reduce((s, x) => s + x, 0);
  const U1 = n1 * n2 + (n1 * (n1 + 1)) / 2 - R1;
  const U2 = n1 * n2 - U1;
  const U = Math.min(U1, U2);
  const W = n1 < n2 ? R1 : n2 < n1 ? R2 : U1 <= U2 ? R1 : R2;
  const sd = Math.sqrt(((n1 * n2) / 12) * (N + 1 - tongTrung([...a, ...b]) / (N * (N - 1))));
  const z = (U - (n1 * n2) / 2) / sd;
  return { n1, n2, R1, R2, hangTB1: R1 / n1, hangTB2: R2 / n2, U1, U2, U, W, z, p2: pValue(z, 'hai', 'z') };
}

/** Wilcoxon dấu hạng cho mẫu cặp, d = x − y; bỏ các hiệu bằng 0. */
export function wilcoxon(x: number[], y: number[]) {
  const d = x.map((v, i) => v - y[i]!).filter((v) => v !== 0);
  const n = d.length;
  const h = xepHang(d.map(Math.abs));
  let Tcong = 0;
  let Ttru = 0;
  d.forEach((v, i) => (v > 0 ? (Tcong += h[i]!) : (Ttru += h[i]!)));
  const sd = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24 - tongTrung(d.map(Math.abs)) / 48);
  const z = (Math.min(Tcong, Ttru) - (n * (n + 1)) / 4) / sd;
  return { n, soDuong: d.filter((v) => v > 0).length, soAm: d.filter((v) => v < 0).length, soBang: x.length - n, Tcong, Ttru, z, p2: pValue(z, 'hai', 'z') };
}

/** Kruskal–Wallis H (hiệu chỉnh trùng hạng), df = k − 1. */
export function kruskal(nhom: number[][]) {
  const tat = nhom.flat();
  const N = tat.length;
  const h = xepHang(tat);
  let pos = 0;
  const hangTB: number[] = [];
  let s = 0;
  for (const g of nhom) {
    const R = h.slice(pos, pos + g.length).reduce((a, x) => a + x, 0);
    pos += g.length;
    hangTB.push(R / g.length);
    s += (R * R) / g.length;
  }
  const H0 = (12 / (N * (N + 1))) * s - 3 * (N + 1);
  const H = H0 / (1 - tongTrung(tat) / (N ** 3 - N));
  const df = nhom.length - 1;
  return { N, hangTB, H, df, p: Math.max(0, 1 - chi2Cdf(H, df)) };
}
