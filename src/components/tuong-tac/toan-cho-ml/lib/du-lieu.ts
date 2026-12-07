/**
 * Dữ liệu dạng ma trận: X cỡ n × p, hàng i là mẫu xᵢᵀ, cột j là đặc trưng.
 * Thống kê mô tả viết bằng phép toán ma trận (hiệp phương sai chia n − 1 như môn Thống kê),
 * khoảng cách, ma trận Gram và PCA hai chiều (hai góc nhìn: phương sai và sai số tái tạo).
 */
export type MaTran = number[][];
export type V2 = [number, number];

export function trungBinhCot(X: MaTran): number[] {
  const n = X.length;
  const p = X[0]?.length ?? 0;
  const m = new Array<number>(p).fill(0);
  for (const h of X) for (let j = 0; j < p; j++) m[j] += h[j];
  return m.map((s) => s / n);
}

export function dinhTam(X: MaTran): MaTran {
  const m = trungBinhCot(X);
  return X.map((h) => h.map((v, j) => v - m[j]));
}

/** S = X_cᵀX_c / (n − 1) */
export function hiepPhuongSai(X: MaTran): MaTran {
  const Xc = dinhTam(X);
  const n = X.length;
  const p = X[0]?.length ?? 0;
  const S: MaTran = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  for (const h of Xc) for (let j = 0; j < p; j++) for (let k = 0; k < p; k++) S[j][k] += h[j] * h[k];
  return S.map((h) => h.map((v) => v / (n - 1)));
}

/** Z = X_c D⁻¹, D = diag(độ lệch chuẩn mẫu); cột hằng (độ lệch chuẩn 0) giữ bằng 0. */
export function chuanHoa(X: MaTran): MaTran {
  const S = hiepPhuongSai(X);
  const s = S.map((h, j) => Math.sqrt(h[j]));
  return dinhTam(X).map((h) => h.map((v, j) => (s[j] > 1e-12 ? v / s[j] : 0)));
}

/** R = D⁻¹SD⁻¹; phần tử dính tới đặc trưng có độ lệch chuẩn 0 không xác định (NaN). */
export function tuongQuan(X: MaTran): MaTran {
  const S = hiepPhuongSai(X);
  const s = S.map((h, j) => Math.sqrt(h[j]));
  return S.map((h, j) => h.map((v, k) => (s[j] > 1e-12 && s[k] > 1e-12 ? v / (s[j] * s[k]) : NaN)));
}

export const tichVoHuong = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
export const chuan = (a: number[]) => Math.sqrt(tichVoHuong(a, a));
export const khoangCach = (a: number[], b: number[]) => chuan(a.map((v, i) => v - b[i]));

/** cos góc giữa hai vectơ; NaN nếu một vectơ bằng 0 */
export function doTuongTuCosin(a: number[], b: number[]): number {
  const na = chuan(a);
  const nb = chuan(b);
  return na === 0 || nb === 0 ? NaN : tichVoHuong(a, b) / (na * nb);
}

/** G = XXᵀ, Gᵢⱼ = xᵢᵀxⱼ */
export const maTranGram = (X: MaTran): MaTran => X.map((a) => X.map((b) => tichVoHuong(a, b)));

/** Dᵢⱼ = √(Gᵢᵢ + Gⱼⱼ − 2Gᵢⱼ) (cắt về 0 khi sai số làm tròn cho số âm nhỏ) */
export function maTranKhoangCach(X: MaTran): MaTran {
  const G = maTranGram(X);
  return G.map((h, i) => h.map((g, j) => Math.sqrt(Math.max(0, G[i][i] + G[j][j] - 2 * g))));
}

export interface Pca2 {
  tam: V2;
  S: [V2, V2];
  /** λ₁ ≥ λ₂ */
  lambda: V2;
  /** vectơ riêng đơn vị tương ứng */
  huong: [V2, V2];
  /** λ₁ / (λ₁ + λ₂) */
  tiLe: number;
}

export function pcaHaiChieu(X: V2[]): Pca2 {
  const m = trungBinhCot(X) as V2;
  const S = hiepPhuongSai(X) as [V2, V2];
  const a = S[0][0];
  const b = S[0][1];
  const c = S[1][1];
  const tb = (a + c) / 2;
  const r = Math.hypot((a - c) / 2, b);
  const l1 = tb + r;
  const l2 = tb - r;
  let h1: V2;
  if (r < 1e-12) h1 = [1, 0];
  else {
    // (S − λ₁I)v = 0: chọn hàng có độ lớn lớn hơn cho ổn định số
    const v: V2 = Math.abs(a - l1) + Math.abs(b) >= Math.abs(b) + Math.abs(c - l1) ? [b, l1 - a] : [l1 - c, b];
    const d = Math.hypot(v[0], v[1]);
    h1 = [v[0] / d, v[1] / d];
  }
  if (h1[0] < 0 || (h1[0] === 0 && h1[1] < 0)) h1 = [-h1[0], -h1[1]];
  const h2: V2 = [-h1[1], h1[0]];
  const tong = l1 + l2;
  return { tam: m, S, lambda: [l1, l2], huong: [h1, h2], tiLe: tong > 0 ? l1 / tong : 1 };
}

export interface HaiGocNhin {
  /** phương sai mẫu của hình chiếu lên w: wᵀSw */
  phuongSai: number;
  /** sai số tái tạo trung bình (chia n − 1): Σ‖xᵢ − x̄ − tᵢw‖² / (n − 1) */
  saiSo: number;
  tongPhuongSai: number;
  /** điểm số tᵢ = (xᵢ − x̄)·w */
  diemSo: number[];
  /** điểm tái tạo x̄ + tᵢw */
  taiTao: V2[];
}

/** Hai góc nhìn của PCA một chiều theo hướng w (tự chuẩn hoá w). */
export function haiGocNhinPca(X: V2[], w0: V2): HaiGocNhin {
  const d = Math.hypot(w0[0], w0[1]);
  const w: V2 = [w0[0] / d, w0[1] / d];
  const m = trungBinhCot(X) as V2;
  const n = X.length;
  const diemSo = X.map((x) => (x[0] - m[0]) * w[0] + (x[1] - m[1]) * w[1]);
  const taiTao = diemSo.map((t) => [m[0] + t * w[0], m[1] + t * w[1]] as V2);
  const phuongSai = diemSo.reduce((s, t) => s + t * t, 0) / (n - 1);
  const saiSo = X.reduce((s, x, i) => s + (x[0] - taiTao[i][0]) ** 2 + (x[1] - taiTao[i][1]) ** 2, 0) / (n - 1);
  const S = hiepPhuongSai(X);
  return { phuongSai, saiSo, tongPhuongSai: S[0][0] + S[1][1], diemSo, taiTao };
}
