import { describe, expect, it } from 'vitest';
import {
  chiaChuoi,
  daThucRangBuoc,
  demNghiem,
  lietKeNghiem,
  nhanDaThuc,
  texDaThuc,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/ham-sinh';

describe('nhân đa thức (tích chập hệ số)', () => {
  it('(1 + x)^2 và (1 + x + x^2)(1 + x)', () => {
    expect(nhanDaThuc([1, 1], [1, 1])).toEqual([1, 2, 1]);
    expect(nhanDaThuc([1, 1, 1], [1, 1])).toEqual([1, 2, 2, 1]);
  });
  it('cắt bớt theo bậc tối đa', () => {
    expect(nhanDaThuc([1, 1, 1], [1, 1, 1], 2)).toEqual([1, 2, 3]);
  });
});

describe('đa thức của một biến có ràng buộc min ≤ x ≤ max', () => {
  it('max hữu hạn và vô hạn (cắt ở bậc N)', () => {
    expect(daThucRangBuoc({ min: 1, max: 3 }, 5)).toEqual([0, 1, 1, 1, 0, 0]);
    expect(daThucRangBuoc({ min: 2, max: Infinity }, 4)).toEqual([0, 0, 1, 1, 1]);
  });
  it('bước nhảy: chỉ số chẵn', () => {
    expect(daThucRangBuoc({ min: 0, max: 6, buoc: 2 }, 6)).toEqual([1, 0, 1, 0, 1, 0, 1]);
  });
  it('viết TeX', () => {
    expect(texDaThuc({ min: 1, max: 3 })).toBe('x + x^{2} + x^{3}');
    expect(texDaThuc({ min: 0, max: Infinity })).toBe('1 + x + x^{2} + \\cdots');
    expect(texDaThuc({ min: 0, max: 6, buoc: 2 })).toBe('1 + x^{2} + x^{4} + x^{6}');
  });
});

describe('đếm nghiệm x_1 + … + x_k = N bằng hệ số của tích', () => {
  it('không ràng buộc trên: bằng C(N + k − 1, k − 1)', () => {
    const rb = [{ min: 0, max: Infinity }, { min: 0, max: Infinity }, { min: 0, max: Infinity }];
    expect(demNghiem(rb, 10)).toBe(66);
  });
  it('khớp với liệt kê trực tiếp', () => {
    const rb = [{ min: 1, max: 4 }, { min: 0, max: 3 }, { min: 2, max: Infinity }, { min: 0, max: 8, buoc: 2 }];
    for (let N = 0; N <= 14; N++) expect(demNghiem(rb, N)).toBe(lietKeNghiem(rb, N).length);
  });
  it('liệt kê có thứ tự từ điển và đúng tổng', () => {
    const ds = lietKeNghiem([{ min: 0, max: 2 }, { min: 1, max: 2 }], 3);
    expect(ds).toEqual([[1, 2], [2, 1]]);
  });
  it('đổi tiền: số cách trả 10 bằng xu 1, 2, 5 là 10', () => {
    const rb = [{ min: 0, max: Infinity }, { min: 0, max: Infinity, buoc: 2 }, { min: 0, max: Infinity, buoc: 5 }];
    expect(demNghiem(rb, 10)).toBe(10);
  });
});

describe('chia chuỗi lũy thừa P(x)/Q(x)', () => {
  it('1/(1 − x − x^2) cho dãy Fibonacci', () => {
    expect(chiaChuoi([1], [1, -1, -1], 7)).toEqual([1, 1, 2, 3, 5, 8, 13, 21]);
  });
  it('1/(1 − x)^2 = Σ (n + 1) x^n', () => {
    expect(chiaChuoi([1], [1, -2, 1], 4)).toEqual([1, 2, 3, 4, 5]);
  });
  it('Q(0) = 0 bị từ chối', () => {
    expect(() => chiaChuoi([1], [0, 1], 3)).toThrow();
  });
});
