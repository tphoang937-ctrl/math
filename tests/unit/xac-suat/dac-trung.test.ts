/** Test thư viện hàm đặc trưng và định lý giới hạn trung tâm (lib/dac-trung.ts): số phức, φ của các phân phối, moment từ φ, tổng chuẩn hoá. */
import { describe, expect, it } from 'vitest';
import {
  nhanPhuc,
  luyThuaPhuc,
  modun,
  DAC_TRUNG,
  dacTrung,
  momentTuDacTrung,
  dacTrungTongChuanHoa,
  saiLechDacTrung,
  PHAN_PHOI_TONG,
  phanPhoiTong,
  khoangCachKolmogorov,
  canBerryEsseen,
} from '../../../src/components/tuong-tac/xac-suat/lib/dac-trung';
import { normalCdf } from '../../../src/components/tuong-tac/xac-suat/lib/phan-phoi';

describe('số phức', () => {
  it('nhân, luỹ thừa nguyên, môđun', () => {
    const z = nhanPhuc({ re: 1, im: 2 }, { re: 3, im: -1 });
    expect(z.re).toBeCloseTo(5, 12);
    expect(z.im).toBeCloseTo(5, 12);
    const w = luyThuaPhuc({ re: 0, im: 1 }, 3); // i³ = −i
    expect(w.re).toBeCloseTo(0, 12);
    expect(w.im).toBeCloseTo(-1, 12);
    expect(modun({ re: 3, im: 4 })).toBeCloseTo(5, 12);
    expect(luyThuaPhuc({ re: 0.3, im: 0.4 }, 0).re).toBe(1);
  });
});

describe('hàm đặc trưng của các phân phối', () => {
  it('Bernoulli p = 0,3 tại t = 1: 1 − p + p·e^{i}', () => {
    const z = dacTrung('bernoulli', 0.3, 1);
    expect(z.re).toBeCloseTo(0.7 + 0.3 * Math.cos(1), 12);
    expect(z.im).toBeCloseTo(0.3 * Math.sin(1), 12);
  });
  it('Poisson λ = 2 tại t = π: e^{−4}', () => {
    const z = dacTrung('poisson', 2, Math.PI);
    expect(z.re).toBeCloseTo(Math.exp(-4), 12);
    expect(z.im).toBeCloseTo(0, 12);
  });
  it('đều U[−1; 1]: sin t / t, bằng 1 tại t = 0', () => {
    expect(dacTrung('deu', 0, 0).re).toBe(1);
    expect(dacTrung('deu', 0, 2).re).toBeCloseTo(Math.sin(2) / 2, 12);
    expect(dacTrung('deu', 0, 2).im).toBeCloseTo(0, 12);
  });
  it('mũ λ = 1 tại t = 1: 1/(1 − i) = (1 + i)/2', () => {
    const z = dacTrung('mu', 1, 1);
    expect(z.re).toBeCloseTo(0.5, 12);
    expect(z.im).toBeCloseTo(0.5, 12);
  });
  it('chuẩn tắc và Cauchy', () => {
    expect(dacTrung('chuan', 0, 1.5).re).toBeCloseTo(Math.exp(-1.125), 12);
    expect(dacTrung('cauchy', 0, -2).re).toBeCloseTo(Math.exp(-2), 12);
  });
  it('dịch và co giãn: φ_{aX+b}(t) = e^{itb} φ_X(at)', () => {
    const t = 0.7;
    const z = dacTrung('mu', 1, t, 2, 0.5);
    const goc = dacTrung('mu', 1, 2 * t);
    expect(z.re).toBeCloseTo(Math.cos(0.5 * t) * goc.re - Math.sin(0.5 * t) * goc.im, 12);
    expect(z.im).toBeCloseTo(Math.sin(0.5 * t) * goc.re + Math.cos(0.5 * t) * goc.im, 12);
    expect(modun(z)).toBeCloseTo(modun(goc), 12);
  });
  it('|φ(t)| ≤ 1 và φ(0) = 1 cho mọi phân phối trong danh sách', () => {
    for (const loai of Object.keys(DAC_TRUNG) as (keyof typeof DAC_TRUNG)[]) {
      const th = DAC_TRUNG[loai].thamSo?.macDinh ?? 0;
      expect(dacTrung(loai, th, 0).re).toBeCloseTo(1, 12);
      for (let t = -8; t <= 8; t += 0.37) expect(modun(dacTrung(loai, th, t))).toBeLessThanOrEqual(1 + 1e-12);
    }
  });
});

describe('moment từ đạo hàm của φ tại 0', () => {
  it('E X = φ′(0)/i, E X² = −φ″(0)', () => {
    const b = momentTuDacTrung((t) => dacTrung('bernoulli', 0.3, t));
    expect(b.m1).toBeCloseTo(0.3, 6);
    expect(b.m2).toBeCloseTo(0.3, 5);
    const p = momentTuDacTrung((t) => dacTrung('poisson', 2, t));
    expect(p.m1).toBeCloseTo(2, 6);
    expect(p.m2).toBeCloseTo(6, 5);
    const m = momentTuDacTrung((t) => dacTrung('mu', 1, t));
    expect(m.m1).toBeCloseTo(1, 6);
    expect(m.m2).toBeCloseTo(2, 5);
    // X + 3 với X ~ N(0; 1): E = 3, E X² = 10
    const c = momentTuDacTrung((t) => dacTrung('chuan', 0, t, 1, 3));
    expect(c.m1).toBeCloseTo(3, 6);
    expect(c.m2).toBeCloseTo(10, 4);
  });
});

describe('hàm đặc trưng của tổng chuẩn hoá', () => {
  it('Bernoulli p = 1/2: φ_{Z_n}(t) = cos(t/√n)^n', () => {
    const z = dacTrungTongChuanHoa('bernoulli', 0.5, 7, 1);
    expect(z.re).toBeCloseTo(Math.cos(1 / Math.sqrt(7)) ** 7, 12);
    expect(z.im).toBeCloseTo(0, 12);
  });
  it('đều U[−1; 1]: (sin s / s)^n với s = t√3/√n', () => {
    const s = (1.3 * Math.sqrt(3)) / Math.sqrt(5);
    expect(dacTrungTongChuanHoa('deu', 0, 5, 1.3).re).toBeCloseTo((Math.sin(s) / s) ** 5, 12);
  });
  it('chuẩn: không đổi với mọi n; Cauchy chia cho n: vẫn e^{−|t|}', () => {
    expect(dacTrungTongChuanHoa('chuan', 0, 9, 2).re).toBeCloseTo(Math.exp(-2), 12);
    expect(dacTrungTongChuanHoa('cauchy', 0, 9, 2).re).toBeCloseTo(Math.exp(-2), 12);
  });
  it('sai lệch so với e^{−t²/2} giảm theo n (mũ, Poisson); Cauchy không giảm', () => {
    const a = saiLechDacTrung('mu', 1, 4);
    const b = saiLechDacTrung('mu', 1, 64);
    expect(b).toBeLessThan(a / 3);
    expect(saiLechDacTrung('poisson', 2, 400)).toBeLessThan(0.02);
    expect(saiLechDacTrung('cauchy', 0, 400)).toBeCloseTo(saiLechDacTrung('cauchy', 0, 1), 12);
    expect(saiLechDacTrung('cauchy', 0, 400)).toBeGreaterThan(0.28);
  });
});

describe('phân phối chính xác của tổng chuẩn hoá', () => {
  it('Bernoulli 1/2, n = 10: P(Z ≤ 0) = P(S ≤ 5) = 638/1024', () => {
    expect(phanPhoiTong('bernoulli', 0.5, 10).cdf(0)).toBeCloseTo(638 / 1024, 12);
  });
  it('mũ, n = 3: P(S ≤ 3) = 1 − 8,5e^{−3}', () => {
    expect(phanPhoiTong('mu', 1, 3).cdf(0)).toBeCloseTo(1 - 8.5 * Math.exp(-3), 10);
  });
  it('đều, n = 2 (tam giác): P(S ≤ 1,5) = 0,875; n = 1: mật độ của Z tại 0 bằng 1/√12', () => {
    expect(phanPhoiTong('deu', 0, 2).cdf(0.5 / Math.sqrt(1 / 6))).toBeCloseTo(0.875, 10);
    expect(phanPhoiTong('deu', 0, 1).matDo!(0)).toBeCloseTo(1 / Math.sqrt(12), 10);
  });
  it('đều, n = 30 (Irwin–Hall): vẫn chính xác, P(Z ≤ 0) = 1/2', () => {
    expect(phanPhoiTong('deu', 0, 30).cdf(0)).toBeCloseTo(0.5, 9);
  });
  it('Poisson λ = 1, n = 4: P(S ≤ 4) với S ~ P(4)', () => {
    const dung = Math.exp(-4) * (1 + 4 + 8 + 32 / 3 + 32 / 3);
    expect(phanPhoiTong('poisson', 1, 4).cdf(0)).toBeCloseTo(dung, 10);
  });
  it('rời rạc: các nguyên tử có tổng xác suất 1', () => {
    const d = phanPhoiTong('bernoulli', 0.3, 20);
    expect(d.diem!.p.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 12);
    expect(d.diem!.z[0]).toBeCloseTo(-6 / Math.sqrt(4.2), 12);
  });
});

describe('khoảng cách Kolmogorov và cận Berry–Esseen', () => {
  it('Bernoulli 1/2, n = 1: sup|F − Φ| = Φ(1) − 1/2', () => {
    expect(khoangCachKolmogorov('bernoulli', 0.5, 1)).toBeCloseTo(normalCdf(1) - 0.5, 6);
  });
  it('ρ = E|X − μ|³ đúng: mũ 12/e − 2, đều 1/32, Bernoulli pq(p² + q²)', () => {
    expect(PHAN_PHOI_TONG.mu.rho(1)).toBeCloseTo(12 / Math.E - 2, 10);
    expect(PHAN_PHOI_TONG.deu.rho(0)).toBeCloseTo(1 / 32, 12);
    expect(PHAN_PHOI_TONG.bernoulli.rho(0.3)).toBeCloseTo(0.21 * 0.58, 12);
  });
  it('khoảng cách giảm theo n và luôn dưới cận Berry–Esseen', () => {
    for (const [loai, th] of [['bernoulli', 0.3], ['mu', 1], ['deu', 0], ['poisson', 2]] as const) {
      const d = PHAN_PHOI_TONG[loai];
      let truoc = Infinity;
      for (const n of [1, 4, 16, 30]) {
        const k = khoangCachKolmogorov(loai, th, n);
        expect(k).toBeLessThan(truoc + 1e-9);
        expect(k).toBeLessThanOrEqual(canBerryEsseen(d.rho(th), d.sigma(th), n));
        truoc = k;
      }
    }
  });
  it('cận Berry–Esseen: 0,4748 ρ/(σ³√n)', () => {
    expect(canBerryEsseen(1, 1, 100)).toBeCloseTo(0.04748, 12);
  });
});
