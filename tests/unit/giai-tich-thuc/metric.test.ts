/** Test cho logic chương Không gian metric (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  khoangCachP,
  bienHinhCau,
  lapAnhXaAfin,
  diemBatDongAfin,
  chanTienNghiem,
  heSoCo,
} from '../../../src/components/tuong-tac/giai-tich-thuc/lib/metric';

describe('khoangCachP', () => {
  it('d₁, d₂, d∞ giữa (0,0) và (3,4)', () => {
    expect(khoangCachP([0, 0], [3, 4], 1)).toBe(7);
    expect(khoangCachP([0, 0], [3, 4], 2)).toBeCloseTo(5, 12);
    expect(khoangCachP([0, 0], [3, 4], Infinity)).toBe(4);
  });
  it('d∞ ≤ d₂ ≤ d₁ ≤ 2·d∞ trên một lưới điểm', () => {
    for (let a = -3; a <= 3; a += 0.7)
      for (let b = -2; b <= 2; b += 0.9) {
        const x: [number, number] = [a, b];
        const y: [number, number] = [0.3, -0.1];
        const d1 = khoangCachP(x, y, 1);
        const d2 = khoangCachP(x, y, 2);
        const dm = khoangCachP(x, y, Infinity);
        expect(dm).toBeLessThanOrEqual(d2 + 1e-12);
        expect(d2).toBeLessThanOrEqual(d1 + 1e-12);
        expect(d1).toBeLessThanOrEqual(2 * dm + 1e-12);
      }
  });
});

describe('bienHinhCau', () => {
  it('mọi điểm trên biên có khoảng cách tới tâm đúng bằng r', () => {
    for (const p of [1, 1.5, 2, 4, Infinity]) {
      const pts = bienHinhCau([1, -1], 2, p, 64);
      expect(pts.length).toBeGreaterThan(8);
      for (const q of pts) expect(khoangCachP(q, [1, -1], p)).toBeCloseTo(2, 9);
    }
  });
  it('hình cầu d₁ là hình thoi: có đỉnh (r, 0) và (0, r)', () => {
    const pts = bienHinhCau([0, 0], 1, 1, 64);
    expect(pts.some(([x, y]) => Math.abs(x - 1) < 1e-9 && Math.abs(y) < 1e-9)).toBe(true);
    expect(pts.some(([x, y]) => Math.abs(x) < 1e-9 && Math.abs(y - 1) < 1e-9)).toBe(true);
  });
  it('hình cầu d∞ là hình vuông: có góc (r, r)', () => {
    const pts = bienHinhCau([0, 0], 1, Infinity, 64);
    expect(pts.some(([x, y]) => Math.abs(x - 1) < 1e-9 && Math.abs(y - 1) < 1e-9)).toBe(true);
  });
});

describe('ánh xạ co afin T(x) = q·R(θ)x + b', () => {
  const b: [number, number] = [1, 0.5];
  it('hệ số co theo d₂ là q', () => {
    expect(heSoCo(0.6, 0.9)).toBeCloseTo(0.6, 12);
  });
  it('điểm bất động thoả T(x*) = x*', () => {
    const x = diemBatDongAfin(0.6, 0.9, b);
    const [tx] = lapAnhXaAfin(0.6, 0.9, b, x, 1).slice(-1);
    expect(tx![0]).toBeCloseTo(x[0], 12);
    expect(tx![1]).toBeCloseTo(x[1], 12);
  });
  it('dãy lặp hội tụ về x* và đánh giá tiên nghiệm qⁿ/(1−q)·d(x₀,x₁) luôn đúng', () => {
    const q = 0.8;
    const th = 2.1;
    const xs = lapAnhXaAfin(q, th, b, [-3, 2], 40);
    expect(xs).toHaveLength(41);
    const xstar = diemBatDongAfin(q, th, b);
    const d01 = khoangCachP(xs[0]!, xs[1]!, 2);
    for (let n = 0; n <= 40; n++) {
      const sai = khoangCachP(xs[n]!, xstar, 2);
      expect(sai).toBeLessThanOrEqual(chanTienNghiem(q, n, d01) + 1e-12);
    }
    expect(khoangCachP(xs[40]!, xstar, 2)).toBeLessThan(1e-2);
  });
  it('chanTienNghiem(0,5; 3; 2) = 0,5³/0,5·2 = 0,5', () => {
    expect(chanTienNghiem(0.5, 3, 2)).toBeCloseTo(0.5, 12);
  });
});
