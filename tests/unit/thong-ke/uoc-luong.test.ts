/** Ước lượng điểm, khoảng tin cậy, cỡ mẫu, hợp lý cực đại (src/components/tuong-tac/thong-ke/lib/uoc-luong.ts). */
import { describe, expect, it } from 'vitest';
import {
  khoangTrungBinh,
  khoangTiLe,
  khoangPhuongSai,
  coMauTrungBinh,
  coMauTiLe,
  moPhongKhoang,
  moPhongPhuongSai,
  logHopLy,
  uocLuongHopLy,
} from '../../../src/components/tuong-tac/thong-ke/lib/uoc-luong';

describe('khoảng tin cậy', () => {
  it('trung bình, chưa biết σ: khớp dòng 95%/99% Confidence Interval for Mean của SPSS', () => {
    const k95 = khoangTrungBinh({ xbar: 44.2, s: 22.749, n: 100, doTinCay: 0.95 });
    expect(k95.toiHan).toBeCloseTo(1.98421695, 6);
    expect(k95.duoi).toBeCloseTo(39.6861, 3);
    expect(k95.tren).toBeCloseTo(48.7139, 3);
    const k99 = khoangTrungBinh({ xbar: 44.2, s: 22.749, n: 100, doTinCay: 0.99 });
    expect(k99.duoi).toBeCloseTo(38.2252, 3);
    expect(k99.tren).toBeCloseTo(50.1748, 3);
  });
  it('trung bình, đã biết σ: dùng z', () => {
    const k = khoangTrungBinh({ xbar: 500, sigma: 20, n: 16, doTinCay: 0.95 });
    expect(k.phanPhoi).toBe('z');
    expect(k.duoi).toBeCloseTo(490.2002, 3);
    expect(k.epsilon).toBeCloseTo(9.79982, 4);
  });
  it('tỉ lệ (xấp xỉ chuẩn, Wald)', () => {
    const k = khoangTiLe(0.65, 400, 0.95);
    expect(k.duoi).toBeCloseTo(0.6032578, 6);
    expect(k.tren).toBeCloseTo(0.6967422, 6);
  });
  it('phương sai (khi bình phương)', () => {
    const k = khoangPhuongSai(14.857142857, 8, 0.95);
    expect(k.duoi).toBeCloseTo(6.4948, 3);
    expect(k.tren).toBeCloseTo(61.5432, 3);
  });
  it('cỡ mẫu tối thiểu (làm tròn lên)', () => {
    expect(coMauTrungBinh(15, 2, 0.95)).toBe(217);
    expect(coMauTiLe(0.03, 0.95)).toBe(1068);
    expect(coMauTiLe(0.05, 0.95, 0.5)).toBe(385);
  });
});

describe('mô phỏng', () => {
  it('khoảng tin cậy 95% trúng μ khoảng 95% số lần; tái lập theo hạt giống', () => {
    const ks = moPhongKhoang({ mu: 50, sigma: 10, n: 20, soKhoang: 2000, doTinCay: 0.95, seed: 4 });
    const trung = ks.filter((k) => k.trung).length / ks.length;
    expect(trung).toBeGreaterThan(0.935);
    expect(trung).toBeLessThan(0.965);
    expect(ks.every((k) => k.trung === (k.duoi <= 50 && 50 <= k.tren))).toBe(true);
    expect(moPhongKhoang({ mu: 50, sigma: 10, n: 5, soKhoang: 3, doTinCay: 0.9, seed: 1 })).toEqual(
      moPhongKhoang({ mu: 50, sigma: 10, n: 5, soKhoang: 3, doTinCay: 0.9, seed: 1 }),
    );
  });
  it('chia n − 1 không chệch, chia n chệch xuống theo hệ số (n − 1)/n', () => {
    const r = moPhongPhuongSai({ sigma: 2, n: 4, soLan: 40000, seed: 9 });
    expect(r.chiaN1 / 4).toBeGreaterThan(0.97);
    expect(r.chiaN1 / 4).toBeLessThan(1.03);
    expect(r.chiaN / 4).toBeGreaterThan(0.72);
    expect(r.chiaN / 4).toBeLessThan(0.78);
  });
});

describe('hợp lý cực đại', () => {
  it('Bernoulli: MLE là tỉ lệ mẫu; log-hợp lý đạt cực đại tại đó', () => {
    const x = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1];
    expect(uocLuongHopLy('bernoulli', x)).toBeCloseTo(0.7, 12);
    expect(logHopLy('bernoulli', x, 0.7)).toBeCloseTo(7 * Math.log(0.7) + 3 * Math.log(0.3), 12);
    expect(logHopLy('bernoulli', x, 0.6)).toBeLessThan(logHopLy('bernoulli', x, 0.7));
  });
  it('Poisson: λ̂ = x̄; mũ: λ̂ = 1/x̄; chuẩn (σ = 1): μ̂ = x̄', () => {
    expect(uocLuongHopLy('poisson', [2, 3, 0, 4, 1])).toBeCloseTo(2, 12);
    expect(logHopLy('poisson', [2, 3, 0, 4, 1], 2)).toBeCloseTo(10 * Math.log(2) - 10 - Math.log(2 * 6 * 24), 10);
    expect(uocLuongHopLy('mu', [0.5, 1.5, 2])).toBeCloseTo(0.75, 12);
    expect(uocLuongHopLy('chuan', [1, 2, 6])).toBeCloseTo(3, 12);
  });
});
