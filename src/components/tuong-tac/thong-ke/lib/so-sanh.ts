/**
 * So sánh trung bình: t theo cặp, hai mẫu độc lập (phương sai gộp và Welch), Levene theo trung bình,
 * ANOVA một nhân tố, Tukey HSD (phân phối khoảng biến thiên chuẩn hoá tính bằng tích phân số).
 * Test: tests/unit/thong-ke/so-sanh.test.ts.
 */
import { logGamma, normalCdf, fCdf } from '../../xac-suat/lib/phan-phoi';
import { trungBinh, phuongSaiMau } from './mo-ta';
import { pValue, tMotMau, type KetQuaT } from './kiem-dinh';
import { phanVi } from './bang-tra';

/** Paired Samples Test từ trung bình d̄ và độ lệch chuẩn S_d của các hiệu (n cặp). */
export function tCap(o: { dbar: number; sd: number; n: number; doTinCay?: number }): KetQuaT {
  return tMotMau({ xbar: o.dbar, s: o.sd, n: o.n, mu0: 0, doTinCay: o.doTinCay });
}

/** Độ lệch chuẩn của hiệu hai biến cặp: S_d² = S₁² + S₂² − 2 r S₁ S₂. */
export function sdHieu(s1: number, s2: number, r: number): number {
  return Math.sqrt(s1 * s1 + s2 * s2 - 2 * r * s1 * s2);
}

export interface HangT {
  se: number;
  t: number;
  df: number;
  p2: number;
  toiHan: number;
  ciDuoi: number;
  ciTren: number;
}

const hang = (md: number, se: number, df: number, c: number): HangT => {
  const t = md / se;
  const toiHan = phanVi('t', 1 - (1 - c) / 2, df);
  return { se, t, df, p2: pValue(t, 'hai', 't', df), toiHan, ciDuoi: md - toiHan * se, ciTren: md + toiHan * se };
};

/** Independent-Samples T Test từ số liệu tóm tắt: hàng phương sai gộp và hàng Welch. */
export function tHaiMau(o: { n1: number; m1: number; s1: number; n2: number; m2: number; s2: number; doTinCay?: number }) {
  const c = o.doTinCay ?? 0.95;
  const md = o.m1 - o.m2;
  const v1 = (o.s1 * o.s1) / o.n1;
  const v2 = (o.s2 * o.s2) / o.n2;
  const dfg = o.n1 + o.n2 - 2;
  const sp2 = ((o.n1 - 1) * o.s1 * o.s1 + (o.n2 - 1) * o.s2 * o.s2) / dfg;
  const seg = Math.sqrt(sp2 * (1 / o.n1 + 1 / o.n2));
  const sew = Math.sqrt(v1 + v2);
  const dfw = (v1 + v2) ** 2 / (v1 * v1 / (o.n1 - 1) + v2 * v2 / (o.n2 - 1));
  return {
    md,
    se1: Math.sqrt(v1),
    se2: Math.sqrt(v2),
    gop: { sp2, ...hang(md, seg, dfg, c) },
    welch: hang(md, sew, dfw, c),
  };
}

export interface TomTatNhom {
  n: number;
  mean: number;
  s: number;
}

/** ANOVA một nhân tố từ cỡ mẫu, trung bình, độ lệch chuẩn của từng nhóm. */
export function anova(g: TomTatNhom[]) {
  const k = g.length;
  const N = g.reduce((a, x) => a + x.n, 0);
  const tb = g.reduce((a, x) => a + x.n * x.mean, 0) / N;
  const ssb = g.reduce((a, x) => a + x.n * (x.mean - tb) ** 2, 0);
  const ssw = g.reduce((a, x) => a + (x.n - 1) * x.s * x.s, 0);
  const dfb = k - 1;
  const dfw = N - k;
  const msb = ssb / dfb;
  const msw = ssw / dfw;
  const F = msb / msw;
  return { k, N, tb, ssb, ssw, sst: ssb + ssw, dfb, dfw, dft: N - 1, msb, msw, F, p: 1 - fCdf(F, dfb, dfw) };
}

export const tomTat = (xs: number[]): TomTatNhom => ({ n: xs.length, mean: trungBinh(xs), s: Math.sqrt(phuongSaiMau(xs)) });

export function anovaTuDuLieu(nhom: number[][]) {
  return anova(nhom.map(tomTat));
}

/** Levene (Based on Mean): ANOVA trên |x − x̄ nhóm|. */
export function levene(nhom: number[][]) {
  const z = nhom.map((xs) => {
    const m = trungBinh(xs);
    return xs.map((x) => Math.abs(x - m));
  });
  const a = anovaTuDuLieu(z);
  return { F: a.F, df1: a.dfb, df2: a.dfw, p: a.p };
}

const simpson = (f: (x: number) => number, a: number, b: number, n: number) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
};

/** P(khoảng biến thiên của k biến N(0;1) độc lập ≤ w). */
function pRange(w: number, k: number): number {
  if (w <= 0) return 0;
  const phi = (z: number) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  return k * simpson((z) => phi(z) * Math.max(0, normalCdf(z) - normalCdf(z - w)) ** (k - 1), -8, 8, 96);
}

/** Hàm phân phối của khoảng biến thiên chuẩn hoá Q(k, ν) (dùng cho Tukey HSD). */
export function ptukey(q: number, k: number, df: number): number {
  if (q <= 0) return 0;
  if (df > 5000) return pRange(q, k);
  const lc = (df / 2) * Math.log(df) - logGamma(df / 2) - (df / 2 - 1) * Math.LN2;
  const g = (s: number) => (s <= 0 ? 0 : Math.exp(lc + (df - 1) * Math.log(s) - (df * s * s) / 2));
  const w = 9 / Math.sqrt(2 * df);
  const a = Math.max(0, 1 - w);
  const b = 1 + w + (df < 10 ? 4 : 0);
  return Math.min(1, simpson((s) => g(s) * pRange(q * s, k), a, b, 72));
}

const boNhoQ = new Map<string, number>();

/** Phân vị của Q(k, ν): giải ptukey(q) = p bằng dây cung có chặn (Illinois), có bộ nhớ đệm. */
export function qtukey(p: number, k: number, df: number): number {
  const khoa = `${p}|${k}|${df}`;
  const daCo = boNhoQ.get(khoa);
  if (daCo !== undefined) return daCo;
  let a = 0.5;
  let b = 12;
  let fa = ptukey(a, k, df) - p;
  let fb = ptukey(b, k, df) - p;
  let x = b;
  let ben = 0;
  for (let i = 0; i < 40; i++) {
    x = (a * fb - b * fa) / (fb - fa);
    const fx = ptukey(x, k, df) - p;
    if (Math.abs(fx) < 1e-9 || Math.abs(b - a) < 1e-7) break;
    if (fx * fb < 0) {
      a = b;
      fa = fb;
      b = x;
      fb = fx;
      ben = 0;
    } else {
      b = x;
      fb = fx;
      if (ben === -1) fa /= 2;
      ben = -1;
    }
  }
  boNhoQ.set(khoa, x);
  return x;
}

export interface CapTukey {
  i: number;
  j: number;
  md: number;
  se: number;
  q: number;
  p: number;
  ciDuoi: number;
  ciTren: number;
}

/** Multiple Comparisons (Tukey HSD, Tukey–Kramer khi cỡ nhóm khác nhau) như SPSS: SE = √(MSW(1/nᵢ + 1/nⱼ)). */
export function tukey(g: TomTatNhom[], doTinCay = 0.95): CapTukey[] {
  const a = anova(g);
  const qc = qtukey(doTinCay, a.k, a.dfw);
  const out: CapTukey[] = [];
  for (let i = 0; i < g.length; i++)
    for (let j = 0; j < g.length; j++) {
      if (i === j) continue;
      const md = g[i]!.mean - g[j]!.mean;
      const se = Math.sqrt(a.msw * (1 / g[i]!.n + 1 / g[j]!.n));
      const q = Math.abs(md) / (se / Math.SQRT2);
      const h = (qc / Math.SQRT2) * se;
      out.push({ i, j, md, se, q, p: 1 - ptukey(q, a.k, a.dfw), ciDuoi: md - h, ciTren: md + h });
    }
  return out;
}
