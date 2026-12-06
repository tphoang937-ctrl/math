/** Bình phương tối thiểu và công thức thực nghiệm (chương 4 Giải tích số). Viết trước mã; đối chiếu tính tay và đáp số đề. */
import { describe, expect, it } from 'vitest';
import { bptt, heChuan, tongBinhPhuong, khopMu, khopLuyThua } from '../../../src/components/tuong-tac/giai-tich-so/lib/binh-phuong-toi-thieu';

const mot = () => 1;
const x1 = (x: number) => x;

describe('hệ phương trình chuẩn', () => {
  it('đường thẳng qua (0;1), (1;3), (2;4), (3;4): hệ 4a + 6b = 12, 6a + 14b = 23', () => {
    const { A, b } = heChuan([0, 1, 2, 3], [1, 3, 4, 4], [mot, x1]);
    expect(A).toEqual([[4, 6], [6, 14]]);
    expect(b).toEqual([12, 23]);
  });
  it('nghiệm y = 1,5 + x, tổng bình phương sai lệch 1,5', () => {
    const c = bptt([0, 1, 2, 3], [1, 3, 4, 4], [mot, x1]);
    expect(c[0]).toBeCloseTo(1.5, 12);
    expect(c[1]).toBeCloseTo(1, 12);
    expect(tongBinhPhuong([0, 1, 2, 3], [1, 3, 4, 4], (x) => 1.5 + x)).toBeCloseTo(1.5, 12);
  });
  it('dữ liệu nằm đúng trên parabol thì khớp lại đúng parabol', () => {
    const xs = [-2, -1, 0, 1, 2, 3];
    const c = bptt(xs, xs.map((x) => 2 - x + 0.5 * x * x), [mot, x1, (x) => x * x]);
    [2, -1, 0.5].forEach((v, i) => expect(c[i]).toBeCloseTo(v, 10));
  });
  it('dạng a sin t + b (đáp số đề: a ≈ −2,179; b ≈ 51,69)', () => {
    const t = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
    const Q = [65, 76, 58, 25, 32, 40, 45, 55, 58, 62, 50];
    const [a, b] = bptt(t, Q, [Math.sin, mot]);
    expect(a).toBeCloseTo(-2.17892, 4);
    expect(b).toBeCloseTo(51.68994, 4);
  });
  it('nghiệm bptt làm nhỏ nhất tổng bình phương (thử lệch hệ số)', () => {
    const xs = [0, 0.5, 1.2, 2, 3.1];
    const ys = [1.1, 1.4, 2.6, 2.9, 4.4];
    const [a, b] = bptt(xs, ys, [mot, x1]);
    const S = tongBinhPhuong(xs, ys, (x) => a! + b! * x);
    for (const [da, db] of [[0.01, 0], [0, -0.01], [-0.02, 0.01]]) expect(tongBinhPhuong(xs, ys, (x) => a! + da! + (b! + db!) * x)).toBeGreaterThan(S);
  });
});

describe('tuyến tính hoá', () => {
  it('N = 25 + Ae^(Bt) qua ln(N − 25) (đáp số đề: A ≈ 80,3005; B ≈ −0,074431)', () => {
    const t = [3, 5, 8, 10, 12, 15];
    const N = [85, 80, 72, 66, 59, 49];
    const { a, b } = khopMu(t, N.map((v) => v - 25));
    expect(a).toBeCloseTo(80.30053, 4);
    expect(b).toBeCloseTo(-0.0744311, 6);
  });
  it('y = a·x^b: dữ liệu đúng 3x^1,5 cho lại a = 3, b = 1,5', () => {
    const xs = [1, 2, 4, 5, 9];
    const { a, b } = khopLuyThua(xs, xs.map((x) => 3 * x ** 1.5));
    expect(a).toBeCloseTo(3, 12);
    expect(b).toBeCloseTo(1.5, 12);
  });
});
