import { describe, expect, it } from 'vitest';
import { compile, compileFn, parseAnswer, answersMatch, ExprError } from '../../src/lib/expr';

describe('compile', () => {
  it('tính phép toán và thứ tự ưu tiên', () => {
    expect(compile('1 + 2*3')()).toBe(7);
    expect(compile('(1 + 2)*3')()).toBe(9);
    expect(compile('2^3^2')()).toBe(512); // kết hợp phải
    expect(compile('-x^2', ['x'])({ x: 3 })).toBe(-9); // -(x^2)
    expect(compile('2^-1')()).toBe(0.5);
  });
  it('hàm và hằng số', () => {
    expect(compile('sin(pi/2)')()).toBeCloseTo(1);
    expect(compile('ln(e)')()).toBeCloseTo(1);
    expect(compile('max(1, 5, 3)')()).toBe(5);
    expect(compile('abs(-2) + sqrt(9)')()).toBe(5);
  });
  it('biểu thức điều kiện cho hàm từng khúc', () => {
    const f = compileFn('x < 1 ? x : x + 1');
    expect(f(0.5)).toBe(0.5);
    expect(f(1)).toBe(2);
    expect(compile('1 < 2 && 2 < 1')()).toBe(0);
    expect(compile('1 < 2 || 2 < 1')()).toBe(1);
  });
  it('tham số bổ sung', () => {
    const f = compileFn('a*x + b', 'x', { a: 2, b: 1 });
    expect(f(3)).toBe(7);
  });
  it('báo lỗi rõ ràng', () => {
    expect(() => compile('2x')).toThrow(ExprError);
    expect(() => compile('y + 1', ['x'])).toThrow(/Biến chưa khai báo/);
    expect(() => compile('foo(1)')).toThrow(/Hàm không hỗ trợ/);
    expect(() => compile('(1 + 2')).toThrow(/Thiếu/);
    expect(() => compile('1 + ')).toThrow(/kết thúc/);
    expect(() => compile('1 $ 2')).toThrow(/Ký tự không hợp lệ/);
  });
  it('chia cho 0 cho Infinity/NaN, không ném lỗi', () => {
    expect(compileFn('1/x')(0)).toBe(Infinity);
    expect(Number.isNaN(compileFn('(x^2-1)/(x-1)')(1))).toBe(true);
  });
});

describe('parseAnswer', () => {
  it('chấp nhận nhiều cách viết', () => {
    expect(parseAnswer('1/2')).toBe(0.5);
    expect(parseAnswer('0,5')).toBe(0.5);
    expect(parseAnswer(' 3 ')).toBe(3);
    expect(parseAnswer('π/2')).toBeCloseTo(Math.PI / 2);
    expect(parseAnswer('√2')).toBeCloseTo(Math.SQRT2);
    expect(parseAnswer('max(1,2)')).toBe(2);
  });
  it('trả NaN khi không đọc được', () => {
    expect(parseAnswer('')).toBeNaN();
    expect(parseAnswer('abc')).toBeNaN();
  });
  it('so khớp với dung sai', () => {
    expect(answersMatch(0.3333333, 1 / 3, 1e-6)).toBe(true);
    expect(answersMatch(0.33, 1 / 3, 1e-6)).toBe(false);
    expect(answersMatch(NaN, 1)).toBe(false);
  });
});
