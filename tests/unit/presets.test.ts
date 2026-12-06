/**
 * Kiểm tra bằng số mọi giá trị toán học ghi trong presets: giới hạn, δ chính xác,
 * N chính xác, đạo hàm, tích phân. Sai một con số ở đây là sai trong bài học.
 */
import { describe, expect, it } from 'vitest';
import { compileFn } from '../../src/lib/expr';
import {
  LIMIT_PRESETS,
  EPS_DELTA_PRESETS,
  SEQUENCE_PRESETS,
  DERIVATIVE_PRESETS,
  INTEGRAL_PRESETS,
  MATRIX_PRESETS,
} from '../../src/lib/math/presets';
import { findDeltaMax, findN } from '../../src/lib/math/limits';
import { simpson, numericDerivative } from '../../src/lib/math/calculus';

const near = (f: (x: number) => number, a: number, side: -1 | 1) => [1e-3, 1e-5, 1e-7].map((h) => f(a + side * h));

describe('LIMIT_PRESETS', () => {
  for (const p of LIMIT_PRESETS) {
    it(`${p.id}: giá trị giới hạn một phía đúng`, () => {
      const f = compileFn(p.expr);
      for (const [side, v] of [
        [-1, p.left],
        [1, p.right],
      ] as const) {
        const ys = near(f, p.a, side);
        if (typeof v === 'number') {
          // khoảng cách tới giới hạn giảm dần và rất nhỏ khi h = 1e-7
          const d = ys.map((y) => Math.abs(y - v));
          expect(d[2]!).toBeLessThan(1e-3);
          expect(d[2]!).toBeLessThanOrEqual(d[0]!);
        }
        else if (v === '+inf') expect(ys.at(-1)!).toBeGreaterThan(1e10);
        else if (v === 'ngoai-mien') ys.forEach((y) => expect(y).toBeNaN());
        else if (v === 'khong-ton-tai') {
          // dao động: có cả giá trị gần 1 và gần −1 trong mọi lân cận nhỏ
          const xs = Array.from({ length: 2000 }, (_, i) => p.a + side * 1e-3 * (i + 1) / 2000);
          const vals = xs.map(f);
          expect(Math.max(...vals)).toBeGreaterThan(0.9);
          expect(Math.min(...vals)).toBeLessThan(-0.9);
        }
      }
    });
  }
});

describe('EPS_DELTA_PRESETS', () => {
  for (const p of EPS_DELTA_PRESETS) {
    it(`${p.id}: L đúng và công thức δ khớp với số`, () => {
      const f = compileFn(p.expr);
      if (p.L === null) {
        expect(findDeltaMax(f, p.a, p.Ltry, 0.4)).toBeNull();
        return;
      }
      expect(findDeltaMax(f, p.a, p.L, 0.05)).not.toBeNull();
      if (p.exactDelta) {
        for (const eps of [0.5, 0.1, 0.03]) expect(findDeltaMax(f, p.a, p.L, eps)).toBeCloseTo(p.exactDelta(eps), 5);
      }
    });
  }
});

/**
 * Số lần tính a(n) trong một test dãy: giới hạn trên đếm được (không đo thời gian) để test không chập chờn
 * khi máy tải nặng. Trước đây mỗi test tính ~300 000 số hạng và có lúc vượt thời gian chờ mặc định 5 giây.
 */
const MAX_LAN_TINH_DAY = 20_000;
const counted = (f: (n: number) => number) => {
  const c = { n: 0 };
  return { c, a: (n: number) => (c.n++, f(n)) };
};

describe('SEQUENCE_PRESETS', () => {
  for (const p of SEQUENCE_PRESETS) {
    it(`${p.id}: giới hạn và N đúng (≤ ${MAX_LAN_TINH_DAY} lần tính số hạng)`, () => {
      const { c, a } = counted(compileFn(p.expr, 'n'));
      kiemTraDay(p, a);
      expect(c.n).toBeLessThanOrEqual(MAX_LAN_TINH_DAY);
    });
  }
});

function kiemTraDay(p: (typeof SEQUENCE_PRESETS)[number], a: (n: number) => number) {
  if (p.L === null) {
    expect(findN(a, p.Ltry, 0.5, 5000)).toBeNull();
    return;
  }
  expect(Math.abs(a(100000) - p.L)).toBeLessThan(1e-4);
  // N chính xác với ε ≥ 0,013 nhỏ hơn vài trăm; 5000 số hạng (findN đòi N ≤ 2500) là đủ bằng chứng
  if (p.exactN) for (const eps of [0.3, 0.07, 0.013]) expect(findN(a, p.L, eps, 5000)).toBe(p.exactN(eps));
}

describe('DERIVATIVE_PRESETS', () => {
  for (const p of DERIVATIVE_PRESETS) {
    it(`${p.id}: đạo hàm đúng`, () => {
      const f = compileFn(p.expr);
      const df = compileFn(p.dexpr);
      for (const x of [-1.3, -0.4, 0.7, 1.9]) {
        if (p.nonDiff?.some((z) => Math.abs(z - x) < 1e-9)) continue;
        expect(numericDerivative(f, x)).toBeCloseTo(df(x), 4);
      }
      for (const z of p.nonDiff ?? []) expect(numericDerivative(f, z)).toBeNaN();
    });
  }
});

describe('INTEGRAL_PRESETS', () => {
  for (const p of INTEGRAL_PRESETS) {
    it(`${p.id}: tích phân đúng`, () => {
      expect(simpson(compileFn(p.expr), p.a, p.b, 20000)).toBeCloseTo(p.exact, 3);
    });
  }
});

describe('MATRIX_PRESETS', () => {
  it('id duy nhất', () => {
    expect(new Set(MATRIX_PRESETS.map((m) => m.id)).size).toBe(MATRIX_PRESETS.length);
  });
});
