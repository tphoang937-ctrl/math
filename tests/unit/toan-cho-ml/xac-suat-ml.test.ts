import { describe, expect, it } from 'vitest';
import { trungVi, nllGauss, nllLaplace, mleGauss, mleLaplace } from '../../../src/components/tuong-tac/toan-cho-ml/lib/mle';
import { khopDuongThang, rss, logHopLyGauss, quyDaoGdMse, nguongBuocMse, triRiengHesseMse } from '../../../src/components/tuong-tac/toan-cho-ml/lib/hoi-quy-ml';

describe('MLE và log-hợp lý âm', () => {
  const d = [1, 2, 3, 4, 10];
  it('trung vị', () => {
    expect(trungVi(d)).toBe(3);
    expect(trungVi([4, 1, 3, 2])).toBe(2.5);
  });
  it('Gauss: MLE là trung bình và phương sai chia n; là cực tiểu của NLL', () => {
    const m = mleGauss(d);
    expect(m.mu).toBe(4);
    expect(m.sigma ** 2).toBeCloseTo((9 + 4 + 1 + 0 + 36) / 5);
    for (const e of [-0.1, 0.1]) {
      expect(nllGauss(d, m.mu + e, m.sigma)).toBeGreaterThan(nllGauss(d, m.mu, m.sigma));
      expect(nllGauss(d, m.mu, m.sigma + e)).toBeGreaterThan(nllGauss(d, m.mu, m.sigma));
    }
  });
  it('NLL Gauss đúng công thức', () => {
    expect(nllGauss([0], 0, 1)).toBeCloseTo(0.5 * Math.log(2 * Math.PI));
  });
  it('Laplace: MLE là trung vị và b là trung bình trị tuyệt đối độ lệch; ngoại lai không kéo trung vị', () => {
    const m = mleLaplace(d);
    expect(m.mu).toBe(3);
    expect(m.b).toBeCloseTo((2 + 1 + 0 + 1 + 7) / 5);
    for (const e of [-0.2, 0.2]) expect(nllLaplace(d, m.mu + e, m.b)).toBeGreaterThan(nllLaplace(d, m.mu, m.b));
    expect(mleLaplace([1, 2, 3, 4, 100]).mu).toBe(3);
    expect(mleGauss([1, 2, 3, 4, 100]).mu).toBe(22);
  });
});

describe('hồi quy tuyến tính: ba góc nhìn', () => {
  const x = [0, 1, 2];
  const y = [1, 2, 4];
  it('nghiệm bình phương tối thiểu (b; a) = (5/6; 3/2), RSS = 1/6', () => {
    const k = khopDuongThang(x, y);
    expect(k.b).toBeCloseTo(5 / 6);
    expect(k.a).toBeCloseTo(3 / 2);
    expect(rss(x, y, k.b, k.a)).toBeCloseTo(1 / 6);
    // phần dư vuông góc với cột 1 và cột x
    const e = y.map((v, i) => v - k.b - k.a * x[i]);
    expect(e.reduce((s, t) => s + t, 0)).toBeCloseTo(0);
    expect(e.reduce((s, t, i) => s + t * x[i], 0)).toBeCloseTo(0);
  });
  it('log-hợp lý Gauss lớn nhất tại σ̂² = RSS/n và tại đường bình phương tối thiểu', () => {
    const k = khopDuongThang(x, y);
    const s2 = rss(x, y, k.b, k.a) / 3;
    const L = (b: number, a: number, s: number) => logHopLyGauss(x, y, b, a, s);
    const s = Math.sqrt(s2);
    expect(L(k.b, k.a, s)).toBeGreaterThan(L(k.b, k.a, s * 1.1));
    expect(L(k.b, k.a, s)).toBeGreaterThan(L(k.b, k.a, s * 0.9));
    expect(L(k.b, k.a, s)).toBeGreaterThan(L(k.b + 0.1, k.a, s));
    expect(L(k.b, k.a, s)).toBeCloseTo(-1.5 * Math.log(2 * Math.PI * s2) - 1.5);
  });
  it('hướng giảm gradient trên MSE: hội tụ khi η dưới ngưỡng, phân kỳ khi trên', () => {
    const ng = nguongBuocMse(x);
    // Hesse = (2/3)XᵀX = (2/3)[[3,3],[3,5]], λmax = (2/3)(4 + √10)
    expect(ng).toBeCloseTo(2 / ((2 / 3) * (4 + Math.sqrt(10))));
    const k = khopDuongThang(x, y);
    const q = quyDaoGdMse(x, y, [0, 0], 0.9 * ng, 400);
    const cuoi = q[q.length - 1];
    expect(cuoi[0]).toBeCloseTo(k.b, 3);
    expect(cuoi[1]).toBeCloseTo(k.a, 3);
    const p = quyDaoGdMse(x, y, [0, 0], 1.1 * ng, 200);
    expect(Math.hypot(...p[p.length - 1])).toBeGreaterThan(100);
  });
});

describe('triRiengHesseMse', () => {
  it('x = (0; 1; 2): trị riêng của (2/n)XᵀX là (2/3)(4 ∓ √10)', () => {
    const [m, M] = triRiengHesseMse([0, 1, 2]);
    expect(m).toBeCloseTo((2 / 3) * (4 - Math.sqrt(10)), 12);
    expect(M).toBeCloseTo((2 / 3) * (4 + Math.sqrt(10)), 12);
    expect(nguongBuocMse([0, 1, 2])).toBeCloseTo(2 / M, 12);
  });
});
