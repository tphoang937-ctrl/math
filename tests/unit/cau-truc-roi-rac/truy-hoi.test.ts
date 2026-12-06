import { describe, expect, it } from 'vitest';
import { giaiTruyHoi, tinhDay, vietHeThuc } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/truy-hoi';

describe('tinhDay: tính lặp a_n = c1 a_{n-1} + c2 a_{n-2}', () => {
  it('Fibonacci và hệ thức bậc một', () => {
    expect(tinhDay([1, 1], [0, 1], 10)).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
    expect(tinhDay([2], [3], 4)).toEqual([3, 6, 12, 24, 48]);
  });
  it('n nhỏ hơn bậc: chỉ trả các điều kiện đầu cần thiết', () => {
    expect(tinhDay([6, -9], [1, 6], 0)).toEqual([1]);
  });
});

/** So công thức nghiệm với dãy tính lặp ở 12 số hạng đầu. */
const khop = (c: number[], dau: number[]) => {
  const g = giaiTruyHoi(c, dau);
  const day = tinhDay(c, dau, 11);
  day.forEach((v, n) => expect(g.congThuc(n)).toBeCloseTo(v, 6));
  return g;
};

describe('giaiTruyHoi: phương trình đặc trưng và công thức nghiệm', () => {
  it('bậc một: a_n = a_0 c^n', () => {
    const g = khop([2], [3]);
    expect(g.loai).toBe('bac-1');
    expect(g.tex).toBe('a_n = 3 \\cdot 2^n');
  });

  it('hai nghiệm nguyên phân biệt: a_n = 5a_{n-1} - 6a_{n-2}, a_0 = 1, a_1 = 4', () => {
    const g = khop([5, -6], [1, 4]);
    expect(g.loai).toBe('phan-biet');
    expect(g.ptDacTrung).toBe('r^2 - 5r + 6 = 0');
    expect(g.nghiemTex).toEqual(['3', '2']);
    // a_n = 2·3^n − 2^n
    expect(g.tex).toBe('a_n = 2 \\cdot 3^n - 2^n');
  });

  it('nghiệm kép: a_n = 6a_{n-1} - 9a_{n-2}, a_0 = 1, a_1 = 6 cho (1 + n)3^n', () => {
    const g = khop([6, -9], [1, 6]);
    expect(g.loai).toBe('kep');
    expect(g.nghiemTex).toEqual(['3']);
    expect(g.tex).toBe('a_n = (1 + n) \\cdot 3^n');
  });

  it('nghiệm kép âm và hệ số phân số: a_n = -4a_{n-1} - 4a_{n-2}, a_0 = 1, a_1 = 0', () => {
    const g = khop([-4, -4], [1, 0]);
    expect(g.loai).toBe('kep');
    // r = −2, α = 1, β = a_1/r − α = −1
    expect(g.tex).toBe('a_n = (1 - n) \\cdot (-2)^n');
  });

  it('nghiệm hữu tỉ: a_n = a_{n-1} + 2a_{n-2} với hệ số α phân số', () => {
    const g = khop([1, 2], [1, 1]);
    // r = 2, −1; α1 = 2/3, α2 = 1/3
    expect(g.tex).toBe('a_n = \\frac{2}{3} \\cdot 2^n + \\frac{1}{3} \\cdot (-1)^n');
  });

  it('nghiệm vô tỉ (Fibonacci): công thức Binet', () => {
    const g = khop([1, 1], [0, 1]);
    expect(g.loai).toBe('phan-biet');
    expect(g.nghiemTex).toEqual(['\\frac{1 + \\sqrt{5}}{2}', '\\frac{1 - \\sqrt{5}}{2}']);
    expect(g.tex).toContain('\\sqrt{5}');
  });

  it('một hệ số α bằng 0 thì bỏ số hạng', () => {
    const g = khop([5, -6], [1, 3]);
    expect(g.tex).toBe('a_n = 3^n');
  });

  it('nghiệm phức: a_n = -a_{n-2} vẫn có công thức đúng (dạng lượng giác)', () => {
    const g = khop([0, -1], [1, 2]);
    expect(g.loai).toBe('phuc');
    expect(g.nghiemTex).toEqual(['i', '-i']);
    expect(g.tex).toBe('a_n = \\cos \\frac{\\pi n}{2} + 2\\sin \\frac{\\pi n}{2}');
    const h = khop([2, -2], [1, 0]);
    expect(h.nghiemTex).toEqual(['1 + i', '1 - i']);
    expect(h.tex).toBe('a_n = (\\sqrt{2})^n \\left(\\cos \\frac{\\pi n}{4} - \\sin \\frac{\\pi n}{4}\\right)');
  });

  it('c2 = 0 coi là bậc một, bậc 0 bị từ chối', () => {
    expect(giaiTruyHoi([3, 0], [2, 6]).loai).toBe('bac-1');
    expect(() => giaiTruyHoi([], [])).toThrow();
  });
});

describe('vietHeThuc: in hệ thức không có hệ số 0 hay 1 thừa', () => {
  it('bỏ hệ số 1, bỏ số hạng hệ số 0, dấu trừ đúng chỗ', () => {
    expect(vietHeThuc(1, 1)).toBe('a_n = a_{n-1} + a_{n-2}');
    expect(vietHeThuc(0, -1)).toBe('a_n = -a_{n-2}');
    expect(vietHeThuc(3, 0)).toBe('a_n = 3a_{n-1}');
    expect(vietHeThuc(-1, 2)).toBe('a_n = -a_{n-1} + 2a_{n-2}');
    expect(vietHeThuc(5, -6)).toBe('a_n = 5a_{n-1} - 6a_{n-2}');
    expect(vietHeThuc(4, -1)).toBe('a_n = 4a_{n-1} - a_{n-2}');
    expect(vietHeThuc(0, 0)).toBe('a_n = 0');
  });
});
