/** Phân vị, xác suất đuôi (bảng tra) và mô phỏng lấy mẫu lặp (src/components/tuong-tac/thong-ke/lib). */
import { describe, expect, it } from 'vitest';
import { phanViT, phanViChi2, phanViF, phanViZ, duoiPhai } from '../../../src/components/tuong-tac/thong-ke/lib/bang-tra';
import { TONG_THE, layMauTrungBinh, chiaLop } from '../../../src/components/tuong-tac/thong-ke/lib/lay-mau';
import { trungBinh, doLechChuan } from '../../../src/components/tuong-tac/thong-ke/lib/mo-ta';

describe('bảng tra tính bằng mã (đối chiếu scipy)', () => {
  it('phân vị Student, kể cả df nhỏ (đuôi dày)', () => {
    expect(phanViT(0.975, 99)).toBeCloseTo(1.98421695, 5);
    expect(phanViT(0.995, 99)).toBeCloseTo(2.62640546, 5);
    expect(phanViT(0.975, 35)).toBeCloseTo(2.03010793, 5);
    expect(phanViT(0.975, 36)).toBeCloseTo(2.028094, 5);
    expect(phanViT(0.975, 1)).toBeCloseTo(12.7062047, 4);
    expect(phanViT(0.025, 9)).toBeCloseTo(-2.26215716, 5);
  });
  it('phân vị chuẩn, khi bình phương, Fisher', () => {
    expect(phanViZ(0.975)).toBeCloseTo(1.959964, 5);
    expect(phanViChi2(0.95, 4)).toBeCloseTo(9.48772904, 5);
    expect(phanViChi2(0.05, 10)).toBeCloseTo(3.94029914, 5);
    expect(phanViF(0.95, 2, 27)).toBeCloseTo(3.35413083, 5);
    expect(phanViF(0.95, 1, 1)).toBeCloseTo(161.447639, 2);
    expect(phanViF(0.99, 3, 20)).toBeCloseTo(4.93819338, 5);
  });
  it('xác suất đuôi phải P(T > x)', () => {
    expect(2 * duoiPhai('t', 2.001, 99)).toBeCloseTo(0.04813, 5);
    expect(2 * duoiPhai('t', 1.846, 99)).toBeCloseTo(0.06788, 5);
    expect(duoiPhai('chi2', 9.48772904, 4)).toBeCloseTo(0.05, 8);
    expect(duoiPhai('z', 1.959964)).toBeCloseTo(0.025, 6);
    expect(duoiPhai('f', 3.35413083, 2, 27)).toBeCloseTo(0.05, 7);
  });
});

describe('lấy mẫu lặp', () => {
  it('mỗi tổng thể khai báo đúng μ, σ (kiểm bằng mô phỏng 1 mẫu rất lớn)', () => {
    for (const tt of Object.values(TONG_THE)) {
      const xs = layMauTrungBinh(tt, 1, 40000, 3);
      expect(Math.abs(trungBinh(xs) - tt.mu)).toBeLessThan(0.05 * tt.sigma + 0.02);
      expect(Math.abs(doLechChuan(xs) / tt.sigma - 1)).toBeLessThan(0.04);
    }
  });
  it('độ lệch chuẩn của x̄ xấp xỉ σ/√n; cùng hạt giống thì cùng kết quả', () => {
    const tt = TONG_THE['lech-phai'];
    const xb = layMauTrungBinh(tt, 25, 4000, 11);
    expect(Math.abs(trungBinh(xb) - tt.mu)).toBeLessThan(0.05 * tt.sigma);
    expect(Math.abs(doLechChuan(xb) / (tt.sigma / 5) - 1)).toBeLessThan(0.06);
    expect(layMauTrungBinh(tt, 5, 10, 2)).toEqual(layMauTrungBinh(tt, 5, 10, 2));
  });
  it('chia lớp cho histogram: đếm đủ, giá trị ở biên phải vào lớp cuối', () => {
    const h = chiaLop([0, 0.5, 1, 1.5, 2], 0, 2, 4);
    expect(h.map((c) => c.dem)).toEqual([1, 1, 1, 2]);
    expect(h[0]!.tu).toBe(0);
    expect(h[3]!.den).toBe(2);
  });
});

describe('layMauLap: trung bình các mẫu và mẫu cuối cùng', () => {
  it('trung bình khớp layMauTrungBinh; mẫu cuối có n giá trị và trung bình bằng x̄ cuối', async () => {
    const { layMauLap } = await import('../../../src/components/tuong-tac/thong-ke/lib/lay-mau');
    const tt = TONG_THE.chuan;
    const r = layMauLap(tt, 8, 30, 5);
    expect(r.trungBinh).toEqual(layMauTrungBinh(tt, 8, 30, 5));
    expect(r.mauCuoi).toHaveLength(8);
    expect(trungBinh(r.mauCuoi)).toBeCloseTo(r.trungBinh[29]!, 10);
    expect(layMauLap(tt, 8, 0, 5)).toEqual({ trungBinh: [], mauCuoi: [] });
  });
});
