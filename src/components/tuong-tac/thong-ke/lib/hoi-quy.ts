/**
 * Tương quan Pearson và hồi quy tuyến tính đơn ŷ = b₀ + b₁x theo bình phương nhỏ nhất:
 * phân tích phương sai, sai số chuẩn và kiểm định t của hệ số, khoảng tin cậy, dự báo.
 * Test: tests/unit/thong-ke/hoi-quy.test.ts.
 */
import { fCdf } from '../../xac-suat/lib/phan-phoi';
import { pValue } from './kiem-dinh';
import { phanVi } from './bang-tra';

export interface HoiQuy {
  n: number;
  xbar: number;
  ybar: number;
  Sxx: number;
  Syy: number;
  Sxy: number;
  b0: number;
  b1: number;
  r: number;
  r2: number;
  /** R² hiệu chỉnh (Adjusted R Square) */
  r2hc: number;
  SSR: number;
  SSE: number;
  SST: number;
  /** bậc tự do phần dư n − 2 */
  df: number;
  mse: number;
  /** sai số chuẩn của ước lượng √MSE */
  s: number;
  seB0: number;
  seB1: number;
  tB0: number;
  tB1: number;
  pB0: number;
  pB1: number;
  F: number;
  pF: number;
  ciB0: [number, number];
  ciB1: [number, number];
  /** t tới hạn dùng cho khoảng tin cậy */
  tc: number;
}

export function hoiQuy(x: number[], y: number[], doTinCay = 0.95): HoiQuy {
  const n = x.length;
  const xbar = x.reduce((s, v) => s + v, 0) / n;
  const ybar = y.reduce((s, v) => s + v, 0) / n;
  let Sxx = 0;
  let Syy = 0;
  let Sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i]! - xbar;
    const dy = y[i]! - ybar;
    Sxx += dx * dx;
    Syy += dy * dy;
    Sxy += dx * dy;
  }
  const b1 = Sxy / Sxx;
  const b0 = ybar - b1 * xbar;
  const r = Sxy / Math.sqrt(Sxx * Syy);
  const SSE = sseDuong(x, y, b0, b1);
  const SST = Syy;
  const SSR = SST - SSE;
  const df = n - 2;
  const mse = SSE / df;
  const s = Math.sqrt(mse);
  const seB1 = s / Math.sqrt(Sxx);
  const seB0 = s * Math.sqrt(1 / n + (xbar * xbar) / Sxx);
  const tB1 = b1 / seB1;
  const tB0 = b0 / seB0;
  const F = SSR / mse;
  const tc = phanVi('t', 1 - (1 - doTinCay) / 2, df);
  return {
    n, xbar, ybar, Sxx, Syy, Sxy, b0, b1, r,
    r2: SSR / SST,
    r2hc: 1 - (1 - SSR / SST) * (n - 1) / df,
    SSR, SSE, SST, df, mse, s, seB0, seB1, tB0, tB1,
    pB0: pValue(tB0, 'hai', 't', df),
    pB1: pValue(tB1, 'hai', 't', df),
    F,
    pF: 1 - fCdf(F, 1, df),
    ciB0: [b0 - tc * seB0, b0 + tc * seB0],
    ciB1: [b1 - tc * seB1, b1 + tc * seB1],
    tc,
  };
}

/** Dự báo tại x₀: khoảng tin cậy cho trung bình E(Y | x₀) và khoảng dự báo cho một giá trị Y. */
export function duBao(m: HoiQuy, x0: number) {
  const yhat = m.b0 + m.b1 * x0;
  const k = 1 / m.n + (x0 - m.xbar) ** 2 / m.Sxx;
  const seTb = m.s * Math.sqrt(k);
  const seDb = m.s * Math.sqrt(1 + k);
  return { yhat, seTb, seDb, ciDuoi: yhat - m.tc * seTb, ciTren: yhat + m.tc * seTb, piDuoi: yhat - m.tc * seDb, piTren: yhat + m.tc * seDb };
}

/** Kiểm định H₀: ρ = 0 với t = r√(n − 2)/√(1 − r²), df = n − 2. */
export function kiemDinhR(r: number, n: number) {
  const df = n - 2;
  const t = (r * Math.sqrt(df)) / Math.sqrt(1 - r * r);
  return { t, df, p: pValue(t, 'hai', 't', df) };
}

/** Tổng bình phương sai số của đường y = a + b x. */
export function sseDuong(x: number[], y: number[], a: number, b: number): number {
  return x.reduce((s, xi, i) => s + (y[i]! - a - b * xi) ** 2, 0);
}
