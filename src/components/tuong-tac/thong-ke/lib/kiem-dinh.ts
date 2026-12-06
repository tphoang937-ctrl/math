/**
 * Kiểm định giả thuyết một mẫu: p-value theo phía, giá trị tới hạn, One-Sample T,
 * tỉ lệ (xấp xỉ chuẩn và nhị thức chính xác), lực kiểm định z.
 * Test: tests/unit/thong-ke/kiem-dinh.test.ts.
 */
import { binomialCdf, normalCdf } from '../../xac-suat/lib/phan-phoi';
import { duoiPhai, phanVi, type PhanPhoi } from './bang-tra';
import { fmt } from '../../../../lib/math/format';

/** Đối thuyết: hai phía (≠), phía trái (<), phía phải (>). */
export type Phia = 'hai' | 'trai' | 'phai';

/** p-value của giá trị thống kê x với phân phối z hoặc t (đối xứng). */
export function pValue(x: number, phia: Phia, pp: 'z' | 't', df = 1): number {
  const phai = duoiPhai(pp, x, df);
  if (phia === 'phai') return phai;
  if (phia === 'trai') return 1 - phai;
  return Math.min(1, 2 * duoiPhai(pp, Math.abs(x), df));
}

/** Giá trị tới hạn: hai phía trả về c > 0 (bác bỏ khi |T| > c); phải: c (T > c); trái: −c (T < −c). */
export function giaTriToiHan(alpha: number, phia: Phia, pp: PhanPhoi, df = 1): number {
  if (phia === 'hai') return phanVi(pp, 1 - alpha / 2, df);
  if (phia === 'phai') return phanVi(pp, 1 - alpha, df);
  return phanVi(pp, alpha, df);
}

/** SPSS chỉ in Sig. hai phía: suy ra p-value một phía theo dấu của t. */
export function motPhiaTuHaiPhia(p2: number, t: number, phia: Exclude<Phia, 'hai'>): number {
  const dungChieu = phia === 'phai' ? t > 0 : t < 0;
  return dungChieu ? p2 / 2 : 1 - p2 / 2;
}

export interface KetQuaT {
  se: number;
  md: number;
  df: number;
  t: number;
  p2: number;
  pTrai: number;
  pPhai: number;
  toiHan: number;
  ciDuoi: number;
  ciTren: number;
}

/** One-Sample T Test từ số liệu tóm tắt; khoảng tin cậy là của hiệu μ − μ₀. */
export function tMotMau(o: { xbar: number; s: number; n: number; mu0: number; doTinCay?: number }): KetQuaT {
  const se = o.s / Math.sqrt(o.n);
  const md = o.xbar - o.mu0;
  const df = o.n - 1;
  const t = md / se;
  const toiHan = phanVi('t', 1 - (1 - (o.doTinCay ?? 0.95)) / 2, df);
  return {
    se,
    md,
    df,
    t,
    p2: pValue(t, 'hai', 't', df),
    pTrai: pValue(t, 'trai', 't', df),
    pPhai: pValue(t, 'phai', 't', df),
    toiHan,
    ciDuoi: md - toiHan * se,
    ciTren: md + toiHan * se,
  };
}

/** Kiểm định tỉ lệ bằng xấp xỉ chuẩn: z = (p̂ − p₀)/√(p₀(1 − p₀)/n). */
export function zTiLe(o: { k: number; n: number; p0: number }) {
  const phat = o.k / o.n;
  const se0 = Math.sqrt((o.p0 * (1 - o.p0)) / o.n);
  const z = (phat - o.p0) / se0;
  return { phat, se0, z, p2: pValue(z, 'hai', 'z'), pTrai: pValue(z, 'trai', 'z'), pPhai: pValue(z, 'phai', 'z') };
}

/** p-value chính xác theo B(n, p₀): trái P(X ≤ k), phải P(X ≥ k), hai phía gấp đôi đuôi nhỏ hơn. */
export function nhiThucChinhXac(k: number, n: number, p0: number, phia: Phia): number {
  const trai = binomialCdf(k, n, p0);
  const phai = 1 - (k > 0 ? binomialCdf(k - 1, n, p0) : 0);
  if (phia === 'trai') return trai;
  if (phia === 'phai') return phai;
  return Math.min(1, 2 * Math.min(trai, phai));
}

/** Lực của kiểm định z khi hiệu thật (đã chuẩn hoá) là d = (μ − μ₀)/SE. */
export function lucKiemDinhZ(d: number, alpha: number, phia: Phia): number {
  if (phia === 'phai') return 1 - normalCdf(phanVi('z', 1 - alpha) - d);
  if (phia === 'trai') return normalCdf(phanVi('z', alpha) - d);
  const c = phanVi('z', 1 - alpha / 2);
  return 1 - normalCdf(c - d) + normalCdf(-c - d);
}

/** Chuỗi "p-value = 0,0368"; nhỏ hơn 0,0001 thì "p-value < 0,0001" (tránh ký hiệu khoa học). */
export function ghiP(p: number): string {
  return p < 1e-4 ? 'p-value < 0,0001' : `p-value = ${fmt(p, 4)}`;
}
