/**
 * Bảng tra tính bằng mã: phân vị và xác suất đuôi của chuẩn, Student, khi bình phương, Fisher.
 * Dùng lại hàm phân phối của môn Xác suất (xac-suat/lib/phan-phoi.ts).
 */
import { normalCdf, normalQuantile, tCdf, tQuantile, chi2Cdf, chi2Quantile, fCdf, fQuantile } from '../../xac-suat/lib/phan-phoi';

export type PhanPhoi = 'z' | 't' | 'chi2' | 'f';

export const phanViZ = (p: number) => normalQuantile(p);
export const phanViT = (p: number, df: number) => tQuantile(p, df);
export const phanViChi2 = (p: number, df: number) => chi2Quantile(p, df);
export const phanViF = (p: number, d1: number, d2: number) => fQuantile(p, d1, d2);

/** Hàm phân phối F(x) = P(T ≤ x). */
export function hamPhanPhoi(pp: PhanPhoi, x: number, d1 = 1, d2 = 1): number {
  if (pp === 'z') return normalCdf(x);
  if (pp === 't') return tCdf(x, d1);
  if (pp === 'chi2') return chi2Cdf(x, d1);
  return fCdf(x, d1, d2);
}

/** P(T > x) */
export function duoiPhai(pp: PhanPhoi, x: number, d1 = 1, d2 = 1): number {
  if (pp === 'z') return normalCdf(-x);
  if (pp === 't') return tCdf(-x, d1);
  return 1 - hamPhanPhoi(pp, x, d1, d2);
}

/** Phân vị mức p: x sao cho P(T ≤ x) = p. */
export function phanVi(pp: PhanPhoi, p: number, d1 = 1, d2 = 1): number {
  if (pp === 'z') return phanViZ(p);
  if (pp === 't') return phanViT(p, d1);
  if (pp === 'chi2') return phanViChi2(p, d1);
  return phanViF(p, d1, d2);
}
