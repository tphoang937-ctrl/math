/**
 * Chương Các định lý giới hạn (tiếp): hàm đặc trưng φ_X(t) = E e^{itX} và định lý giới hạn trung tâm.
 * Mọi giá trị đều tính chính xác (công thức đóng hoặc tổng hữu hạn), không mô phỏng.
 */
import { binomialPmf, poissonPmf, normalCdf, gammaP, logChoose, logGamma } from './phan-phoi';

export interface SoPhuc {
  re: number;
  im: number;
}

export const nhanPhuc = (a: SoPhuc, b: SoPhuc): SoPhuc => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
export const modun = (z: SoPhuc) => Math.hypot(z.re, z.im);
/** e^{iθ} */
export const quay = (theta: number): SoPhuc => ({ re: Math.cos(theta), im: Math.sin(theta) });
/** e^{z} */
export const muPhuc = (z: SoPhuc): SoPhuc => {
  const r = Math.exp(z.re);
  return { re: r * Math.cos(z.im), im: r * Math.sin(z.im) };
};
/** z^n với n nguyên không âm (dạng cực: r^n, góc nhân n – đúng với mọi nhánh của arg). */
export function luyThuaPhuc(z: SoPhuc, n: number): SoPhuc {
  if (n === 0) return { re: 1, im: 0 };
  const r = modun(z);
  if (r === 0) return { re: 0, im: 0 };
  const g = Math.atan2(z.im, z.re) * n;
  const rn = r ** n;
  return { re: rn * Math.cos(g), im: rn * Math.sin(g) };
}

export interface ThamSo {
  nhan: string;
  min: number;
  max: number;
  step: number;
  macDinh: number;
}

export interface PhanPhoiDacTrung {
  ten: string;
  thamSo?: ThamSo;
  /** φ_X(t) */
  phi: (t: number, th: number) => SoPhuc;
  /** kỳ vọng, phương sai (NaN nếu không tồn tại) */
  kyVong: (th: number) => number;
  phuongSai: (th: number) => number;
  /** công thức φ dạng TeX */
  tex: string;
}

export const DAC_TRUNG: Record<'bernoulli' | 'poisson' | 'deu' | 'mu' | 'chuan' | 'cauchy', PhanPhoiDacTrung> = {
  bernoulli: {
    ten: 'Bernoulli B(1; p)',
    thamSo: { nhan: 'p', min: 0.05, max: 0.95, step: 0.05, macDinh: 0.3 },
    phi: (t, p) => ({ re: 1 - p + p * Math.cos(t), im: p * Math.sin(t) }),
    kyVong: (p) => p,
    phuongSai: (p) => p * (1 - p),
    tex: '1 - p + p\\,e^{it}',
  },
  poisson: {
    ten: 'Poisson P(λ)',
    thamSo: { nhan: 'λ', min: 0.2, max: 6, step: 0.1, macDinh: 2 },
    phi: (t, l) => muPhuc({ re: l * (Math.cos(t) - 1), im: l * Math.sin(t) }),
    kyVong: (l) => l,
    phuongSai: (l) => l,
    tex: 'e^{\\lambda(e^{it} - 1)}',
  },
  deu: {
    ten: 'Đều U[−1; 1]',
    phi: (t) => ({ re: Math.abs(t) < 1e-12 ? 1 : Math.sin(t) / t, im: 0 }),
    kyVong: () => 0,
    phuongSai: () => 1 / 3,
    tex: '\\dfrac{\\sin t}{t}',
  },
  mu: {
    ten: 'Mũ Exp(λ)',
    thamSo: { nhan: 'λ', min: 0.2, max: 4, step: 0.1, macDinh: 1 },
    // λ/(λ − it) = λ(λ + it)/(λ² + t²)
    phi: (t, l) => ({ re: (l * l) / (l * l + t * t), im: (l * t) / (l * l + t * t) }),
    kyVong: (l) => 1 / l,
    phuongSai: (l) => 1 / (l * l),
    tex: '\\dfrac{\\lambda}{\\lambda - it}',
  },
  chuan: {
    ten: 'Chuẩn N(0; 1)',
    phi: (t) => ({ re: Math.exp(-(t * t) / 2), im: 0 }),
    kyVong: () => 0,
    phuongSai: () => 1,
    tex: 'e^{-t^2/2}',
  },
  cauchy: {
    ten: 'Cauchy (mật độ 1/(π(1 + x²)))',
    phi: (t) => ({ re: Math.exp(-Math.abs(t)), im: 0 }),
    kyVong: () => NaN,
    phuongSai: () => NaN,
    tex: 'e^{-|t|}',
  },
};

export type LoaiDacTrung = keyof typeof DAC_TRUNG;

/** φ_{aX + b}(t) = e^{itb} φ_X(at). */
export function dacTrung(loai: LoaiDacTrung, th: number, t: number, a = 1, b = 0): SoPhuc {
  const z = DAC_TRUNG[loai].phi(a * t, th);
  return b === 0 ? z : nhanPhuc(quay(t * b), z);
}

/** Moment lấy từ đạo hàm của φ tại 0 (sai phân trung tâm): E X = φ′(0)/i, E X² = −φ″(0). */
export function momentTuDacTrung(phi: (t: number) => SoPhuc, h = 1e-4): { m1: number; m2: number } {
  const a = phi(h);
  const b = phi(-h);
  const o = phi(0);
  return { m1: (a.im - b.im) / (2 * h), m2: -(a.re - 2 * o.re + b.re) / (h * h) };
}

/**
 * Hàm đặc trưng của tổng chuẩn hoá Z_n = (S_n − nμ)/(σ√n) của n bản độc lập:
 * φ_{Z_n}(t) = [e^{−isμ} φ(s)]^n, s = t/(σ√n). Với Cauchy (không có μ, σ) dùng S_n/n: [φ(t/n)]^n.
 */
export function dacTrungTongChuanHoa(loai: LoaiDacTrung, th: number, n: number, t: number): SoPhuc {
  const d = DAC_TRUNG[loai];
  if (loai === 'cauchy') return luyThuaPhuc(d.phi(t / n, th), n);
  const mu = d.kyVong(th);
  const s = t / (Math.sqrt(d.phuongSai(th)) * Math.sqrt(n));
  return luyThuaPhuc(nhanPhuc(quay(-s * mu), d.phi(s, th)), n);
}

/** max_{|t| ≤ T} |φ_{Z_n}(t) − e^{−t²/2}| trên lưới đều. */
export function saiLechDacTrung(loai: LoaiDacTrung, th: number, n: number, T = 6, N = 600): number {
  let m = 0;
  for (let i = 0; i <= N; i++) {
    const t = -T + (2 * T * i) / N;
    const z = dacTrungTongChuanHoa(loai, th, n, t);
    m = Math.max(m, Math.hypot(z.re - Math.exp(-(t * t) / 2), z.im));
  }
  return m;
}

// ───────────────────────── Định lý giới hạn trung tâm: phân phối chính xác của tổng ─────────────────────────

export interface PhanPhoiTong {
  ten: string;
  thamSo?: ThamSo;
  mu: (th: number) => number;
  sigma: (th: number) => number;
  /** ρ = E|X − μ|³ (cho cận Berry–Esseen) */
  rho: (th: number) => number;
  roiRac: boolean;
  /** n tối đa tính chính xác ổn định */
  nMax: number;
}

const rhoPoisson = (l: number) => {
  let s = 0;
  const K = Math.ceil(l + 40 * Math.sqrt(l) + 40);
  for (let k = 0; k <= K; k++) s += Math.abs(k - l) ** 3 * poissonPmf(k, l);
  return s;
};

export const PHAN_PHOI_TONG: Record<'bernoulli' | 'deu' | 'mu' | 'poisson', PhanPhoiTong> = {
  bernoulli: {
    ten: 'Bernoulli B(1; p)',
    thamSo: { nhan: 'p', min: 0.05, max: 0.95, step: 0.05, macDinh: 0.3 },
    mu: (p) => p,
    sigma: (p) => Math.sqrt(p * (1 - p)),
    rho: (p) => p * (1 - p) * (p * p + (1 - p) * (1 - p)),
    roiRac: true,
    nMax: 400,
  },
  deu: {
    ten: 'Đều U[0; 1]',
    mu: () => 0.5,
    sigma: () => Math.sqrt(1 / 12),
    rho: () => 1 / 32,
    roiRac: false,
    nMax: 30,
  },
  mu: {
    ten: 'Mũ Exp(λ)',
    mu: (l) => 1 / l,
    sigma: (l) => 1 / l,
    rho: (l) => (12 / Math.E - 2) / l ** 3,
    roiRac: false,
    nMax: 400,
  },
  poisson: {
    ten: 'Poisson P(λ)',
    thamSo: { nhan: 'λ', min: 0.1, max: 5, step: 0.1, macDinh: 0.5 },
    mu: (l) => l,
    sigma: (l) => Math.sqrt(l),
    rho: rhoPoisson,
    roiRac: true,
    nMax: 400,
  },
};

export type LoaiTong = keyof typeof PHAN_PHOI_TONG;

export interface PhanPhoiZ {
  /** P(Z_n ≤ z) */
  cdf: (z: number) => number;
  /** mật độ của Z_n (liên tục) */
  matDo?: (z: number) => number;
  /** nguyên tử của Z_n (rời rạc): giá trị tăng dần và xác suất */
  diem?: { z: number[]; p: number[] };
}

/** Irwin–Hall: hàm phân phối của tổng n biến U[0; 1] độc lập tại x (dùng đối xứng để giảm triệt tiêu). */
function irwinHallCdf(n: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= n) return 1;
  if (x > n / 2) return 1 - irwinHallCdf(n, n - x);
  let s = 0;
  const lg = logGamma(n + 1);
  for (let k = 0; k <= Math.floor(x); k++) s += (k % 2 ? -1 : 1) * Math.exp(logChoose(n, k) + n * Math.log(x - k) - lg);
  return Math.min(1, Math.max(0, s));
}
function irwinHallPdf(n: number, x: number): number {
  if (x <= 0 || x >= n) return 0;
  if (n === 1) return 1;
  if (x > n / 2) return irwinHallPdf(n, n - x);
  let s = 0;
  const lg = logGamma(n);
  for (let k = 0; k <= Math.floor(x); k++) s += (k % 2 ? -1 : 1) * Math.exp(logChoose(n, k) + (n - 1) * Math.log(x - k) - lg);
  return Math.max(0, s);
}

function roiRacZ(k0: number, p: number[], mu: number, sd: number): PhanPhoiZ {
  const z = p.map((_, i) => (k0 + i - mu) / sd);
  const tl: number[] = [];
  p.reduce((s, v, i) => (tl[i] = s + v), 0);
  return {
    diem: { z, p },
    cdf: (x) => {
      // số nguyên tử có z ≤ x (tìm nhị phân)
      let lo = 0;
      let hi = z.length;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (z[m] <= x + 1e-12) lo = m + 1;
        else hi = m;
      }
      return lo === 0 ? 0 : Math.min(1, tl[lo - 1]);
    },
  };
}

/** Phân phối chính xác của Z_n = (S_n − nμ)/(σ√n). */
export function phanPhoiTong(loai: LoaiTong, th: number, n: number): PhanPhoiZ {
  const d = PHAN_PHOI_TONG[loai];
  const mu = n * d.mu(th);
  const sd = d.sigma(th) * Math.sqrt(n);
  if (loai === 'bernoulli') {
    return roiRacZ(0, Array.from({ length: n + 1 }, (_, k) => binomialPmf(k, n, th)), mu, sd);
  }
  if (loai === 'poisson') {
    const m = n * th;
    const K = Math.ceil(m + 12 * Math.sqrt(m) + 20);
    return roiRacZ(0, Array.from({ length: K + 1 }, (_, k) => poissonPmf(k, m)), mu, sd);
  }
  if (loai === 'deu') {
    return { cdf: (z) => irwinHallCdf(n, mu + z * sd), matDo: (z) => sd * irwinHallPdf(n, mu + z * sd) };
  }
  // mũ: λS_n ~ Gamma(n; 1), λ(nμ + zσ√n) = n + z√n
  const r = Math.sqrt(n);
  const lg = logGamma(n);
  return {
    cdf: (z) => (n + z * r <= 0 ? 0 : gammaP(n, n + z * r)),
    matDo: (z) => {
      const x = n + z * r;
      return x <= 0 ? 0 : r * Math.exp((n - 1) * Math.log(x) - x - lg);
    },
  };
}

/** sup_z |P(Z_n ≤ z) − Φ(z)|. Rời rạc: xét hai phía mỗi bước nhảy; liên tục: lưới mịn trên [−8; 8]. */
export function khoangCachKolmogorov(loai: LoaiTong, th: number, n: number): number {
  const F = phanPhoiTong(loai, th, n);
  let m = 0;
  if (F.diem) {
    let truoc = 0;
    F.diem.z.forEach((z, i) => {
      const ph = normalCdf(z);
      const sau = truoc + F.diem!.p[i];
      m = Math.max(m, Math.abs(truoc - ph), Math.abs(sau - ph));
      truoc = sau;
    });
    return m;
  }
  for (let i = 0; i <= 8000; i++) {
    const z = -8 + i * 0.002;
    m = Math.max(m, Math.abs(F.cdf(z) - normalCdf(z)));
  }
  return m;
}

/** Hằng số Berry–Esseen cho tổng các biến độc lập cùng phân phối (Shevtsova, 2011). */
export const HANG_SO_BERRY_ESSEEN = 0.4748;

/** Cận Berry–Esseen: sup_z |F_{Z_n}(z) − Φ(z)| ≤ C ρ/(σ³√n). */
export const canBerryEsseen = (rho: number, sigma: number, n: number) => (HANG_SO_BERRY_ESSEEN * rho) / (sigma ** 3 * Math.sqrt(n));
