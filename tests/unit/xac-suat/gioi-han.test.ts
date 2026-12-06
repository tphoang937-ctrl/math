/** Test thư viện chương Các định lý giới hạn: Chebyshev, quỹ đạo trung bình mẫu, các dạng hội tụ (lib/gioi-han.ts). */
import { describe, expect, it } from 'vitest';
import {
  PHAN_PHOI_DUOI,
  canChebyshev,
  quyDaoTrungBinh,
  tiLeNgoaiDai,
  cuaSo,
  giaTriCuaSo,
  momentLuyThua,
} from '../../../src/components/tuong-tac/xac-suat/lib/gioi-han';
import { normalCdf } from '../../../src/components/tuong-tac/xac-suat/lib/phan-phoi';

describe('xác suất đuôi và cận Chebyshev', () => {
  it('kỳ vọng, độ lệch chuẩn đúng', () => {
    expect(PHAN_PHOI_DUOI.deu.mu).toBeCloseTo(0.5, 12);
    expect(PHAN_PHOI_DUOI.deu.sigma).toBeCloseTo(1 / Math.sqrt(12), 12);
    expect(PHAN_PHOI_DUOI.mu.sigma).toBe(1);
    expect(PHAN_PHOI_DUOI['ba-diem'].sigma).toBeCloseTo(1, 12);
    expect(PHAN_PHOI_DUOI['nhi-thuc'].mu).toBeCloseTo(3, 12);
    expect(PHAN_PHOI_DUOI['nhi-thuc'].sigma).toBeCloseTo(Math.sqrt(2.1), 12);
  });
  it('đuôi chính xác P(|X − μ| ≥ kσ)', () => {
    expect(PHAN_PHOI_DUOI.deu.duoi(1)).toBeCloseTo(1 - 2 / Math.sqrt(12), 10);
    expect(PHAN_PHOI_DUOI.deu.duoi(2)).toBe(0);
    expect(PHAN_PHOI_DUOI.mu.duoi(2)).toBeCloseTo(Math.exp(-3), 10);
    expect(PHAN_PHOI_DUOI.mu.duoi(0.5)).toBeCloseTo(Math.exp(-1.5) + 1 - Math.exp(-0.5), 10);
    expect(PHAN_PHOI_DUOI.chuan.duoi(1.96)).toBeCloseTo(2 * (1 - normalCdf(1.96)), 10);
    expect(PHAN_PHOI_DUOI['ba-diem'].duoi(2)).toBeCloseTo(0.25, 12);
    expect(PHAN_PHOI_DUOI['ba-diem'].duoi(2.01)).toBe(0);
    // Bin(10; 0,3), k = 1: |X − 3| ≥ √2,1 ≈ 1,449 ⇔ X ≤ 1 hoặc X ≥ 5
    const pmf = (j: number) => {
      let c = 1;
      for (let i = 0; i < j; i++) c = (c * (10 - i)) / (i + 1);
      return c * 0.3 ** j * 0.7 ** (10 - j);
    };
    const dung = pmf(0) + pmf(1) + [5, 6, 7, 8, 9, 10].reduce((s, j) => s + pmf(j), 0);
    expect(PHAN_PHOI_DUOI['nhi-thuc'].duoi(1)).toBeCloseTo(dung, 10);
  });
  it('cận Chebyshev min(1, 1/k²) luôn lớn hơn hoặc bằng đuôi thật; dấu bằng ở phân phối ba điểm, k = 2', () => {
    expect(canChebyshev(0.5)).toBe(1);
    expect(canChebyshev(2)).toBe(0.25);
    for (const d of Object.values(PHAN_PHOI_DUOI))
      for (const k of [0.5, 1, 1.5, 2, 3, 4]) expect(d.duoi(k)).toBeLessThanOrEqual(canChebyshev(k) + 1e-12);
  });
});

describe('quỹ đạo trung bình mẫu', () => {
  it('tái lập theo hạt giống, đúng kích thước, giá trị đầu là một quan sát', () => {
    const a = quyDaoTrungBinh(7, 'mu', 200, 5);
    const b = quyDaoTrungBinh(7, 'mu', 200, 5);
    expect(a).toEqual(b);
    expect(a.length).toBe(5);
    expect(a[0].length).toBe(200);
    expect(a[0][0]).toBeGreaterThanOrEqual(0);
  });
  it('trung bình mẫu sau 5000 lần gần kỳ vọng (luật số lớn)', () => {
    for (const k of ['deu', 'mu', 'chuan', 'ba-diem', 'nhi-thuc'] as const) {
      const q = quyDaoTrungBinh(11, k, 5000, 3);
      for (const d of q) expect(Math.abs(d[4999] - PHAN_PHOI_DUOI[k].mu)).toBeLessThan(0.15);
    }
  });
  it('tỉ lệ quỹ đạo ngoài dải μ ± ε tại thời điểm n', () => {
    const q = [
      [0, 2, 1.05],
      [0, 0.5, 1.5],
    ];
    expect(tiLeNgoaiDai(q, 1, 0.2, 3)).toBe(0.5);
    expect(tiLeNgoaiDai(q, 1, 0.2, 2)).toBe(1);
  });
});

describe('các dạng hội tụ', () => {
  it('cửa sổ trượt: n = 2^k + j cho khoảng [j/2^k; (j + 1)/2^k]', () => {
    expect(cuaSo(1)).toEqual([0, 1]);
    expect(cuaSo(2)).toEqual([0, 0.5]);
    expect(cuaSo(3)).toEqual([0.5, 1]);
    expect(cuaSo(4)).toEqual([0, 0.25]);
    expect(cuaSo(7)).toEqual([0.75, 1]);
  });
  it('mỗi ω nằm trong đúng một cửa sổ ở mỗi tầng: X_n(ω) = 1 vô hạn lần', () => {
    const w = 0.3;
    for (let k = 0; k < 8; k++) {
      let dem = 0;
      for (let j = 0; j < 2 ** k; j++) dem += giaTriCuaSo(2 ** k + j, w);
      expect(dem).toBe(1);
    }
  });
  it('E|X_n|^p của X_n = ±n^a với xác suất 1/(2n^b) mỗi phía là n^(ap − b)', () => {
    expect(momentLuyThua(2, 5, 2, 10)).toBeCloseTo(0.1, 12);
    expect(momentLuyThua(2, 5, 3, 10)).toBeCloseTo(10, 9);
    expect(momentLuyThua(2, 5, 2.5, 7)).toBeCloseTo(1, 12);
  });
});
