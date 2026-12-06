/**
 * Ước lượng: khoảng tin cậy (trung bình, tỉ lệ, phương sai), cỡ mẫu, mô phỏng,
 * hàm log-hợp lý và ước lượng hợp lý cực đại của vài mô hình thông dụng.
 * Test: tests/unit/thong-ke/uoc-luong.test.ts.
 */
import { createRng, sampleNormal } from '../../xac-suat/lib/ngau-nhien';
import { logGamma } from '../../xac-suat/lib/phan-phoi';
import { phanViT, phanViZ, phanViChi2 } from './bang-tra';

export interface Khoang {
  duoi: number;
  tren: number;
  /** độ chính xác (nửa độ rộng) */
  epsilon: number;
  /** giá trị tới hạn z hoặc t */
  toiHan: number;
  phanPhoi: 'z' | 't';
  se: number;
}

/** x̄ ± t_{α/2; n−1}·S/√n (chưa biết σ) hoặc x̄ ± z_{α/2}·σ/√n (đã biết σ). */
export function khoangTrungBinh(o: { xbar: number; n: number; doTinCay: number; s?: number; sigma?: number }): Khoang {
  const a = 1 - o.doTinCay;
  const biet = o.sigma !== undefined;
  const toiHan = biet ? phanViZ(1 - a / 2) : phanViT(1 - a / 2, o.n - 1);
  const se = (biet ? o.sigma! : o.s!) / Math.sqrt(o.n);
  const epsilon = toiHan * se;
  return { duoi: o.xbar - epsilon, tren: o.xbar + epsilon, epsilon, toiHan, phanPhoi: biet ? 'z' : 't', se };
}

/** p̂ ± z_{α/2}·√(p̂(1 − p̂)/n) */
export function khoangTiLe(phat: number, n: number, doTinCay: number): Khoang {
  const toiHan = phanViZ(1 - (1 - doTinCay) / 2);
  const se = Math.sqrt((phat * (1 - phat)) / n);
  const epsilon = toiHan * se;
  return { duoi: phat - epsilon, tren: phat + epsilon, epsilon, toiHan, phanPhoi: 'z', se };
}

/** ((n − 1)S²/χ²_{α/2; n−1}; (n − 1)S²/χ²_{1−α/2; n−1}) */
export function khoangPhuongSai(s2: number, n: number, doTinCay: number): { duoi: number; tren: number } {
  const a = 1 - doTinCay;
  return { duoi: ((n - 1) * s2) / phanViChi2(1 - a / 2, n - 1), tren: ((n - 1) * s2) / phanViChi2(a / 2, n - 1) };
}

/** n nhỏ nhất để z_{α/2}·σ/√n ≤ ε */
export function coMauTrungBinh(sigma: number, epsilon: number, doTinCay: number): number {
  const z = phanViZ(1 - (1 - doTinCay) / 2);
  return Math.ceil(((z * sigma) / epsilon) ** 2 - 1e-9);
}

/** n nhỏ nhất để z_{α/2}·√(p(1 − p)/n) ≤ ε; mặc định p = 0,5 (trường hợp xấu nhất). */
export function coMauTiLe(epsilon: number, doTinCay: number, p = 0.5): number {
  const z = phanViZ(1 - (1 - doTinCay) / 2);
  return Math.ceil((z * z * p * (1 - p)) / (epsilon * epsilon) - 1e-9);
}

export interface KhoangMoPhong {
  xbar: number;
  duoi: number;
  tren: number;
  trung: boolean;
}

/** soKhoang khoảng tin cậy t, mỗi khoảng từ một mẫu cỡ n của N(μ; σ²). */
export function moPhongKhoang(o: { mu: number; sigma: number; n: number; soKhoang: number; doTinCay: number; seed: number }): KhoangMoPhong[] {
  const rng = createRng(o.seed);
  const out: KhoangMoPhong[] = [];
  for (let i = 0; i < o.soKhoang; i++) {
    const x = Array.from({ length: o.n }, () => sampleNormal(rng, o.mu, o.sigma));
    const xbar = x.reduce((a, b) => a + b, 0) / o.n;
    const s = Math.sqrt(x.reduce((a, b) => a + (b - xbar) ** 2, 0) / (o.n - 1));
    const k = khoangTrungBinh({ xbar, s, n: o.n, doTinCay: o.doTinCay });
    out.push({ xbar, duoi: k.duoi, tren: k.tren, trung: k.duoi <= o.mu && o.mu <= k.tren });
  }
  return out;
}

/** Trung bình (qua soLan mẫu cỡ n của N(0; σ²)) của Σ(x − x̄)²/n và Σ(x − x̄)²/(n − 1). */
export function moPhongPhuongSai(o: { sigma: number; n: number; soLan: number; seed: number }): { chiaN: number; chiaN1: number; cacGiaTri: number[] } {
  const rng = createRng(o.seed);
  let tong = 0;
  const cacGiaTri: number[] = [];
  for (let i = 0; i < o.soLan; i++) {
    const x = Array.from({ length: o.n }, () => sampleNormal(rng, 0, o.sigma));
    const m = x.reduce((a, b) => a + b, 0) / o.n;
    const ss = x.reduce((a, b) => a + (b - m) ** 2, 0);
    tong += ss;
    cacGiaTri.push(ss / (o.n - 1));
  }
  return { chiaN: tong / (o.soLan * o.n), chiaN1: tong / (o.soLan * (o.n - 1)), cacGiaTri };
}

export type MoHinh = 'bernoulli' | 'poisson' | 'mu' | 'chuan';

/** ln L(θ) cho mẫu x; mô hình chuẩn coi σ = 1 đã biết, tham số là μ. */
export function logHopLy(m: MoHinh, x: number[], t: number): number {
  const n = x.length;
  const s = x.reduce((a, b) => a + b, 0);
  if (m === 'bernoulli') return s * Math.log(t) + (n - s) * Math.log(1 - t);
  if (m === 'poisson') return s * Math.log(t) - n * t - x.reduce((a, k) => a + logGamma(k + 1), 0);
  if (m === 'mu') return n * Math.log(t) - t * s;
  return -0.5 * n * Math.log(2 * Math.PI) - 0.5 * x.reduce((a, b) => a + (b - t) ** 2, 0);
}

/** Nghiệm của phương trình hợp lý (dạng đóng). */
export function uocLuongHopLy(m: MoHinh, x: number[]): number {
  const xbar = x.reduce((a, b) => a + b, 0) / x.length;
  return m === 'mu' ? 1 / xbar : xbar;
}
