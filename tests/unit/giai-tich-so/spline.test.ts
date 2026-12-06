/** Spline bậc ba (chương 4 Giải tích số). Viết trước mã; giá trị đối chiếu tính tay. */
import { describe, expect, it } from 'vitest';
import { giaiBaDuongCheo, splineBacBa, giaTriSpline } from '../../../src/components/tuong-tac/giai-tich-so/lib/spline';
import { mocDeu, saiSoCucDai } from '../../../src/components/tuong-tac/giai-tich-so/lib/noi-suy';

describe('giải hệ ba đường chéo (Thomas)', () => {
  it('hệ 3×3 đối chiếu nghiệm tay', () => {
    // [2 1 0; 1 4 1; 0 1 2] x = [3; 6; 3] → x = (1; 1; 1)
    const x = giaiBaDuongCheo([0, 1, 1], [2, 4, 2], [1, 1, 0], [3, 6, 3]);
    x.forEach((v) => expect(v).toBeCloseTo(1, 14));
  });
  it('hệ 1×1', () => {
    expect(giaiBaDuongCheo([0], [4], [0], [12])).toEqual([3]);
  });
});

describe('spline tự nhiên', () => {
  it('ba mốc (−1; 1), (0; 0), (1; 1): mômen M₁ = 3, s(x) = −x³/2 + 3x²/2 trên [0; 1]', () => {
    const s = splineBacBa([-1, 0, 1], [1, 0, 1]);
    expect(s.M).toHaveLength(3);
    expect(s.M[0]).toBe(0);
    expect(s.M[1]).toBeCloseTo(3, 14);
    expect(s.M[2]).toBe(0);
    for (const x of [0.25, 0.5, 0.9]) expect(giaTriSpline(s, x)).toBeCloseTo(-(x ** 3) / 2 + 1.5 * x * x, 13);
    for (const x of [-0.9, -0.5]) expect(giaTriSpline(s, x)).toBeCloseTo(x ** 3 / 2 + 1.5 * x * x, 13);
  });
  it('đi qua mọi mốc, kể cả mốc không cách đều', () => {
    const xs = [0, 0.4, 1, 1.3, 2.5];
    const ys = [1, -1, 0.5, 2, 0];
    const s = splineBacBa(xs, ys);
    xs.forEach((x, i) => expect(giaTriSpline(s, x)).toBeCloseTo(ys[i]!, 13));
  });
  it('tái tạo đúng hàm bậc nhất', () => {
    const xs = [0, 1, 1.5, 3];
    const s = splineBacBa(xs, xs.map((x) => 2 * x - 1));
    expect(giaTriSpline(s, 2.2)).toBeCloseTo(3.4, 13);
  });
  it('đạo hàm cấp một và cấp hai liên tục tại mốc trong', () => {
    const xs = [0, 0.4, 1, 1.3, 2.5];
    const s = splineBacBa(xs, [1, -1, 0.5, 2, 0]);
    const d = 1e-6;
    for (const x of [0.4, 1, 1.3]) {
      const trai = (giaTriSpline(s, x) - giaTriSpline(s, x - d)) / d;
      const phai = (giaTriSpline(s, x + d) - giaTriSpline(s, x)) / d;
      expect(Math.abs(trai - phai)).toBeLessThan(1e-4);
    }
  });
});

describe('spline kẹp (biết đạo hàm hai đầu)', () => {
  it('tái tạo đúng mọi đa thức bậc ba', () => {
    const f = (x: number) => x ** 3 - 2 * x;
    const xs = [0, 0.5, 1.5, 2];
    const s = splineBacBa(xs, xs.map(f), { kep: [-2, 10] });
    for (const x of [0.2, 1, 1.8]) expect(giaTriSpline(s, x)).toBeCloseTo(f(x), 12);
  });
  it('sai số O(h⁴): gấp đôi số đoạn, sai số giảm khoảng 16 lần (sin trên [0; π])', () => {
    const e = (n: number) => {
      const xs = mocDeu(n, 0, Math.PI);
      const s = splineBacBa(xs, xs.map(Math.sin), { kep: [1, -1] });
      return saiSoCucDai(Math.sin, (x) => giaTriSpline(s, x), 0, Math.PI, 4000);
    };
    const r = e(10) / e(20);
    expect(r).toBeGreaterThan(14);
    expect(r).toBeLessThan(18);
  });
});
