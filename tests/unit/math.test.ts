import { describe, expect, it } from 'vitest';
import { fmt } from '../../src/lib/math/format';
import { samplePath, isJump } from '../../src/lib/math/sampling';
import { riemannSum, riemannRects, simpson, differenceQuotient, numericDerivative } from '../../src/lib/math/calculus';
import { apply, det, mul, eigen2, lerpFromIdentity, I2, type Mat2 } from '../../src/lib/math/linalg';
import { binomialPmf, binomialRange, binomialCoefficient, normalPdf, logGamma } from '../../src/lib/math/probability';

describe('fmt', () => {
  it('dấu phẩy thập phân, bỏ số 0 thừa, dấu trừ chuẩn', () => {
    expect(fmt(0.5)).toBe('0,5');
    expect(fmt(2)).toBe('2');
    expect(fmt(Math.PI, 3)).toBe('3,142');
    expect(fmt(-1.25, 2)).toBe('−1,25');
    expect(fmt(-0.0001, 2)).toMatch(/e/);
    expect(fmt(Infinity)).toBe('+∞');
    expect(fmt(NaN)).toBe('không xác định');
  });
});

describe('samplePath', () => {
  it('hàm liên tục cho một đường', () => {
    expect(samplePath(Math.sin, -3, 3, { yRange: [-2, 2] })).toHaveLength(1);
  });
  it('ngắt tại bước nhảy', () => {
    const f = (x: number) => (x < 1 ? x : x + 1);
    expect(samplePath(f, -1, 3, { yRange: [-1, 4] })).toHaveLength(2);
  });
  it('ngắt tại tiệm cận đứng và ngoài miền xác định', () => {
    expect(samplePath((x) => 1 / x, -2, 2, { samples: 401, yRange: [-5, 5] }).length).toBe(2);
    expect(samplePath(Math.sqrt, -1, 2, { yRange: [-1, 2] })).toHaveLength(1);
  });
  it('isJump phân biệt hàm dốc liên tục với gián đoạn', () => {
    expect(isJump((x) => 100 * x, 0, 0.1, 1)).toBe(false);
    expect(isJump(Math.sign, -0.1, 0.1, 0.5)).toBe(true);
  });
});

describe('tổng Riemann và đạo hàm', () => {
  it('tổng trái/phải/giữa của x² trên [0, 1] với n = 4 (tính tay)', () => {
    const f = (x: number) => x * x;
    // trái: (0 + 1/16 + 4/16 + 9/16)/4 = 14/64
    expect(riemannSum(f, 0, 1, 4, 'trai')).toBeCloseTo(14 / 64, 12);
    // phải: (1 + 4 + 9 + 16)/16/4 = 30/64
    expect(riemannSum(f, 0, 1, 4, 'phai')).toBeCloseTo(30 / 64, 12);
    // giữa: (1 + 9 + 25 + 49)/64/4 = 84/256
    expect(riemannSum(f, 0, 1, 4, 'giua')).toBeCloseTo(84 / 256, 12);
  });
  it('hội tụ về tích phân khi n lớn', () => {
    expect(riemannSum(Math.sin, 0, Math.PI, 2000, 'giua')).toBeCloseTo(2, 5);
    expect(simpson(Math.exp, 0, 1)).toBeCloseTo(Math.E - 1, 10);
  });
  it('hình chữ nhật có đúng số lượng và điểm đại diện', () => {
    const r = riemannRects((x) => x, 0, 2, 4, 'giua');
    expect(r).toHaveLength(4);
    expect(r[0]).toMatchObject({ x0: 0, x1: 0.5, xi: 0.25, h: 0.25 });
  });
  it('tỉ sai phân và đạo hàm số', () => {
    expect(differenceQuotient((x) => x * x, 1, 0.5)).toBeCloseTo(2.5);
    expect(numericDerivative(Math.sin, 0)).toBeCloseTo(1, 6);
    expect(numericDerivative(Math.abs, 0)).toBeNaN();
  });
});

describe('ma trận 2×2', () => {
  const A: Mat2 = [1, 2, 3, 4];
  it('nhân vectơ, định thức, tích', () => {
    expect(apply(A, [1, 1])).toEqual([3, 7]);
    expect(det(A)).toBe(-2);
    expect(mul(A, I2)).toEqual(A);
    mul([0, -1, 1, 0], [0, -1, 1, 0]).forEach((x, i) => expect(x).toBeCloseTo([-1, 0, 0, -1][i]!)); // quay 90° hai lần
  });
  it('nội suy từ ma trận đơn vị', () => {
    expect(lerpFromIdentity(A, 0)).toEqual(I2);
    expect(lerpFromIdentity(A, 1)).toEqual(A);
  });
  it('trị riêng và vectơ riêng', () => {
    const e = eigen2([2, 1, 1, 2]);
    expect(e.values).toEqual([3, 1]);
    for (let i = 0; i < 2; i++) {
      const v = e.vectors[i]!;
      const Av = apply([2, 1, 1, 2], v);
      expect(Av[0]).toBeCloseTo(e.values[i]! * v[0]);
      expect(Av[1]).toBeCloseTo(e.values[i]! * v[1]);
    }
    expect(eigen2([0, -1, 1, 0]).values).toEqual([]); // quay: không có trị riêng thực
    expect(eigen2([1, 1, 0, 1]).values).toEqual([1]); // trượt: trị riêng kép, khuyết
    expect(eigen2([2, 0, 0, 2]).values).toEqual([2, 2]);
  });
});

describe('xác suất', () => {
  it('hệ số nhị thức và log Gamma', () => {
    expect(binomialCoefficient(5, 2)).toBe(10);
    expect(binomialCoefficient(60, 30)).toBeCloseTo(1.1826458156486e17, -5);
    expect(logGamma(5)).toBeCloseTo(Math.log(24), 10);
  });
  it('pmf nhị thức: giá trị tính tay và tổng bằng 1', () => {
    expect(binomialPmf(3, 0.5, 1)).toBeCloseTo(3 / 8, 12);
    expect(binomialPmf(10, 0.3, 3)).toBeCloseTo(120 * 0.3 ** 3 * 0.7 ** 7, 12);
    let s = 0;
    for (let k = 0; k <= 40; k++) s += binomialPmf(40, 0.37, k);
    expect(s).toBeCloseTo(1, 10);
    expect(binomialPmf(5, 0, 0)).toBe(1);
    expect(binomialPmf(5, 1, 5)).toBe(1);
  });
  it('xác suất một khoảng và mật độ chuẩn', () => {
    expect(binomialRange(4, 0.5, 0, 4)).toBeCloseTo(1);
    expect(binomialRange(4, 0.5, 1, 2)).toBeCloseTo(4 / 16 + 6 / 16);
    expect(normalPdf(0, 0, 1)).toBeCloseTo(1 / Math.sqrt(2 * Math.PI));
  });
});
