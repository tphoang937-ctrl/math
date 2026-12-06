/** Test thư viện biến ngẫu nhiên liên tục (src/components/tuong-tac/xac-suat/lib/lien-tuc.ts). */
import { describe, expect, it } from 'vitest';
import { simpson, phanVi, MAT_DO, kyVongLienTuc, phuongSaiLienTuc, poissonProcess } from '../../../src/components/tuong-tac/xac-suat/lib/lien-tuc';
import { normalCdf } from '../../../src/components/tuong-tac/xac-suat/lib/phan-phoi';

describe('simpson', () => {
  it('tích phân đúng tới 1e-8 cho hàm trơn', () => {
    expect(simpson((x) => x * x, 0, 1)).toBeCloseTo(1 / 3, 10);
    expect(simpson(Math.sin, 0, Math.PI)).toBeCloseTo(2, 8);
    expect(simpson((x) => Math.exp(-x), 0, 30)).toBeCloseTo(1, 8);
  });
  it('a > b đổi dấu, a = b cho 0', () => {
    expect(simpson((x) => x, 1, 0)).toBeCloseTo(-0.5, 10);
    expect(simpson((x) => x, 2, 2)).toBe(0);
  });
});

describe('phanVi', () => {
  it('tìm x với F(x) = p bằng chia đôi', () => {
    expect(phanVi((x) => 1 - Math.exp(-x), 0.5, 0, 50)).toBeCloseTo(Math.LN2, 8);
    expect(phanVi((x) => normalCdf(x), 0.975, -10, 10)).toBeCloseTo(1.959964, 5);
  });
});

describe('MAT_DO (các mật độ dựng sẵn)', () => {
  for (const [id, d] of Object.entries(MAT_DO)) {
    it(`${id}: tích phân bằng 1, F khớp tích phân của f, kỳ vọng và phương sai khớp số`, () => {
      expect(simpson(d.f, d.lo, d.hi, 4000)).toBeCloseTo(1, 6);
      for (const t of [0.2, 0.5, 0.8]) {
        const x = d.lo + t * (d.hi - d.lo);
        expect(d.F(x)).toBeCloseTo(simpson(d.f, d.lo, x, 4000), 6);
      }
      expect(kyVongLienTuc(d.f, d.lo, d.hi)).toBeCloseTo(d.kyVong, 5);
      expect(phuongSaiLienTuc(d.f, d.lo, d.hi)).toBeCloseTo(d.phuongSai, 4);
      expect(d.F(d.lo - 1)).toBeCloseTo(0, 8);
      expect(d.F(d.hi + 1)).toBeCloseTo(1, 8);
    });
  }
  it('mật độ tam giác trên [0; 2] có kỳ vọng 1, phương sai 1/6', () => {
    expect(MAT_DO['tam-giac'].kyVong).toBeCloseTo(1, 12);
    expect(MAT_DO['tam-giac'].phuongSai).toBeCloseTo(1 / 6, 12);
  });
});

describe('poissonProcess (dòng Poisson có hạt giống)', () => {
  it('cùng hạt giống cho cùng dãy, các thời điểm tăng và nằm trong [0; T]', () => {
    const a = poissonProcess(42, 2, 10);
    const b = poissonProcess(42, 2, 10);
    expect(a).toEqual(b);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeGreaterThan(a[i - 1]);
    expect(a.every((t) => t >= 0 && t <= 10)).toBe(true);
  });
  it('số điểm trung bình xấp xỉ λT', () => {
    let s = 0;
    for (let seed = 1; seed <= 400; seed++) s += poissonProcess(seed, 3, 5).length;
    expect(s / 400).toBeGreaterThan(14);
    expect(s / 400).toBeLessThan(16);
  });
});
