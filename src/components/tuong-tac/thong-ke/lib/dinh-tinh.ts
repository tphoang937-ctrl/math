/**
 * Dữ liệu định tính: so sánh hai tỉ lệ (z), bảng chéo (Pearson χ², Likelihood Ratio, Linear-by-Linear,
 * Yates và Fisher cho 2×2), kiểm định phù hợp.
 * Test: tests/unit/thong-ke/dinh-tinh.test.ts.
 */
import { chi2Cdf, logGamma } from '../../xac-suat/lib/phan-phoi';
import { pValue } from './kiem-dinh';

const duoiChi2 = (x: number, df: number) => Math.max(0, 1 - chi2Cdf(x, df));

/** Kiểm định H₀: p₁ = p₂ với tỉ lệ gộp; kèm khoảng tin cậy 95% cho p₁ − p₂ (sai số không gộp). p2 là p-value hai phía. */
export function zHaiTiLe(o: { k1: number; n1: number; k2: number; n2: number }) {
  const phat1 = o.k1 / o.n1;
  const phat2 = o.k2 / o.n2;
  const pGop = (o.k1 + o.k2) / (o.n1 + o.n2);
  const se0 = Math.sqrt(pGop * (1 - pGop) * (1 / o.n1 + 1 / o.n2));
  const z = (phat1 - phat2) / se0;
  const se = Math.sqrt((phat1 * (1 - phat1)) / o.n1 + (phat2 * (1 - phat2)) / o.n2);
  const h = phat1 - phat2;
  // p2: p-value hai phía
  return { phat1, phat2, pGop, se0, z, p2: pValue(z, 'hai', 'z'), pTrai: pValue(z, 'trai', 'z'), pPhai: pValue(z, 'phai', 'z'), se, ciDuoi: h - 1.959964 * se, ciTren: h + 1.959964 * se };
}

const lnC = (n: number, k: number) => logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);

/** Fisher chính xác hai phía cho bảng [[a, b], [c, d]]: cộng các bảng cùng biên có xác suất ≤ bảng quan sát. */
function fisher(a: number, b: number, c: number, d: number): number {
  const r1 = a + b;
  const c1 = a + c;
  const N = a + b + c + d;
  const pr = (x: number) => Math.exp(lnC(c1, x) + lnC(N - c1, r1 - x) - lnC(N, r1));
  const p0 = pr(a);
  let s = 0;
  for (let x = Math.max(0, r1 + c1 - N); x <= Math.min(r1, c1); x++) {
    const p = pr(x);
    if (p <= p0 * (1 + 1e-7)) s += p;
  }
  return Math.min(1, s);
}

/** Phân tích bảng chéo r×c như SPSS Crosstabs/Chi-Square. Điểm của hàng, cột là 1, 2, … (Linear-by-Linear). */
export function bangCheo(O: number[][]) {
  const r = O.length;
  const c = O[0]!.length;
  const tongHang = O.map((h) => h.reduce((a, x) => a + x, 0));
  const tongCot = O[0]!.map((_, j) => O.reduce((a, h) => a + h[j]!, 0));
  const N = tongHang.reduce((a, x) => a + x, 0);
  const E = O.map((_, i) => O[0]!.map((__, j) => (tongHang[i]! * tongCot[j]!) / N));
  const dongGop = O.map((h, i) => h.map((o, j) => (o - E[i]![j]!) ** 2 / E[i]![j]!));
  const chi2 = dongGop.flat().reduce((a, x) => a + x, 0);
  const G2 = 2 * O.flatMap((h, i) => h.map((o, j) => (o > 0 ? o * Math.log(o / E[i]![j]!) : 0))).reduce((a, x) => a + x, 0);
  const df = (r - 1) * (c - 1);
  // Linear-by-Linear: (N − 1) r² với r là hệ số tương quan Pearson giữa điểm hàng và điểm cột
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  O.forEach((h, i) =>
    h.forEach((o, j) => {
      const x = i + 1;
      const y = j + 1;
      sx += o * x;
      sy += o * y;
      sxx += o * x * x;
      syy += o * y * y;
      sxy += o * x * y;
    }),
  );
  const cov = sxy - (sx * sy) / N;
  const rr = cov / Math.sqrt((sxx - (sx * sx) / N) * (syy - (sy * sy) / N));
  const linear = (N - 1) * rr * rr;
  const Eph = E.flat();
  const minE = Math.min(...Eph);
  const soONho5 = Eph.filter((e) => e < 5).length;
  let yates: number | undefined;
  let fisherP: number | undefined;
  if (r === 2 && c === 2) {
    const [[a, b], [cc, d]] = O as [[number, number], [number, number]];
    const t = Math.max(0, Math.abs(a * d - b * cc) - N / 2);
    yates = (N * t * t) / (tongHang[0]! * tongHang[1]! * tongCot[0]! * tongCot[1]!);
    fisherP = fisher(a, b, cc, d);
  }
  return {
    N,
    tongHang,
    tongCot,
    E,
    dongGop,
    chi2,
    df,
    p: duoiChi2(chi2, df),
    G2,
    pG2: duoiChi2(G2, df),
    linear,
    pLinear: duoiChi2(linear, 1),
    hsTuongQuan: rr,
    minE,
    soONho5,
    tiLeONho5: soONho5 / Eph.length,
    yates,
    pYates: yates === undefined ? undefined : duoiChi2(yates, 1),
    fisher: fisherP,
  };
}

/** Kiểm định phù hợp: H₀ các xác suất là p (tổng bằng 1). */
export function phuHop(O: number[], p: number[]) {
  const N = O.reduce((a, x) => a + x, 0);
  const E = p.map((x) => x * N);
  const dongGop = O.map((o, i) => (o - E[i]!) ** 2 / E[i]!);
  const chi2 = dongGop.reduce((a, x) => a + x, 0);
  const df = O.length - 1;
  return { N, E, dongGop, chi2, df, p: duoiChi2(chi2, df), minE: Math.min(...E) };
}
