/** Test cho logic chương Tích phân Lebesgue (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  xapXiDonGian,
  tongRiemannDuoi,
  tongLebesgue,
  doDoTapTren,
  DAY_HAM_MAU,
  tichPhanSo,
  cacKhoangTren,
} from '../../../src/components/tuong-tac/giai-tich-thuc/lib/tich-phan';

const binhPhuong = (x: number) => x * x;

describe('xapXiDonGian φₙ = min(n, ⌊2ⁿ f⌋ / 2ⁿ)', () => {
  it('giá trị cụ thể và sai số ≤ 2⁻ⁿ khi f ≤ n', () => {
    expect(xapXiDonGian(0.7, 1)).toBe(0.5);
    expect(xapXiDonGian(0.7, 3)).toBe(0.625);
    expect(xapXiDonGian(10, 2)).toBe(2);
    for (let v = 0; v <= 3; v += 0.137) {
      const p = xapXiDonGian(v, 4);
      expect(p).toBeLessThanOrEqual(v);
      expect(v - p).toBeLessThan(2 ** -4 + 1e-12);
    }
  });
  it('dãy φₙ tăng theo n', () => {
    for (let v = 0; v <= 5; v += 0.31)
      for (let n = 1; n < 8; n++) expect(xapXiDonGian(v, n + 1)).toBeGreaterThanOrEqual(xapXiDonGian(v, n));
  });
});

describe('Riemann và Lebesgue cho x² trên [0; 1]', () => {
  it('độ đo của {x² > y} trên [0; 1] là 1 − √y', () => {
    expect(doDoTapTren(binhPhuong, 0, 1, 0.25)).toBeCloseTo(0.5, 3);
    expect(doDoTapTren(binhPhuong, 0, 1, 0.81)).toBeCloseTo(0.1, 3);
  });
  it('tổng dưới Riemann với N khoảng = (N−1)(2N−1)/(6N²)', () => {
    const N = 10;
    expect(tongRiemannDuoi(binhPhuong, 0, 1, N)).toBeCloseTo(((N - 1) * (2 * N - 1)) / (6 * N * N), 12);
  });
  it('tổng Lebesgue (chia trục tung) ≤ 1/3 và tiến về 1/3', () => {
    const s10 = tongLebesgue(binhPhuong, 0, 1, 10);
    const s200 = tongLebesgue(binhPhuong, 0, 1, 200);
    expect(s10).toBeLessThanOrEqual(1 / 3 + 1e-3);
    expect(Math.abs(s200 - 1 / 3)).toBeLessThan(5e-3);
    expect(Math.abs(s200 - 1 / 3)).toBeLessThan(Math.abs(s10 - 1 / 3));
  });
  it('tichPhanSo của x² trên [0; 2] = 8/3', () => {
    expect(tichPhanSo(binhPhuong, 0, 2)).toBeCloseTo(8 / 3, 5);
  });
});

describe('cacKhoangTren', () => {
  it('{x² > 1/4} trên [0; 1] là một khoảng ≈ (0,5; 1]', () => {
    const I = cacKhoangTren(binhPhuong, 0, 1, 0.25);
    expect(I).toHaveLength(1);
    expect(I[0]![0]).toBeCloseTo(0.5, 2);
    expect(I[0]![1]).toBeCloseTo(1, 2);
  });
  it('{sin(2πx) > 0,5} trên [0; 2] gồm hai khoảng', () => {
    expect(cacKhoangTren((x) => Math.sin(2 * Math.PI * x), 0, 2, 0.5)).toHaveLength(2);
  });
});

describe('dãy hàm mẫu', () => {
  const lay = (id: string) => DAY_HAM_MAU.find((d) => d.id === id)!;
  it('bướu nhọn n·1(0;1/n): tích phân luôn 1, giới hạn từng điểm 0', () => {
    const d = lay('buou-nhon');
    expect(d.tichPhan(5)).toBe(1);
    expect(d.tichPhanGioiHan).toBe(0);
    expect(d.f(5, 0.1)).toBe(5);
    expect(d.f(5, 0.3)).toBe(0);
    expect(tichPhanSo((x) => d.f(7, x), d.mien[0], d.mien[1], 20000)).toBeCloseTo(1, 2);
  });
  it('xⁿ trên [0; 1]: tích phân 1/(n+1) → 0 = tích phân giới hạn (hội tụ bị chặn)', () => {
    const d = lay('x-mu-n');
    expect(d.tichPhan(4)).toBeCloseTo(0.2, 12);
    expect(d.tichPhanGioiHan).toBe(0);
    expect(d.doiChoDuoc).toBe(true);
  });
  it('bướu trượt 1[n; n+1]: không đổi chỗ được', () => {
    const d = lay('buou-truot');
    expect(d.tichPhan(3)).toBe(1);
    expect(d.doiChoDuoc).toBe(false);
  });
  it('(1 − x/n)ⁿ trên [0; n] tăng về e^(−x): tích phân n/(n+1) → 1 (hội tụ đơn điệu)', () => {
    const d = lay('mu-tang');
    expect(d.tichPhan(9)).toBeCloseTo(0.9, 12);
    expect(d.tichPhanGioiHan).toBe(1);
    expect(tichPhanSo((x) => d.f(9, x), 0, 9, 20000)).toBeCloseTo(0.9, 3);
  });
});
