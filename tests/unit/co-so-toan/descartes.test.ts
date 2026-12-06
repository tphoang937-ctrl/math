import { describe, it, expect } from 'vitest';
import { tich, tapCon, maNhiPhan, tuMa, vietTapHuuHan, vietCap } from '../../../src/components/tuong-tac/co-so-toan/lib/descartes';

describe('tích Descartes', () => {
  it('liệt kê cặp theo thứ tự, số phần tử m·n', () => {
    const P = tich(['a', 'b'], ['1', '2', '3']);
    expect(P).toHaveLength(6);
    expect(P.map(vietCap)).toEqual(['(a, 1)', '(a, 2)', '(a, 3)', '(b, 1)', '(b, 2)', '(b, 3)']);
    expect(tich([], ['1'])).toEqual([]);
  });
  it('A × B khác B × A khi A ≠ B', () => {
    const ab = tich(['1', '2'], ['x']).map(vietCap);
    const ba = tich(['x'], ['1', '2']).map(vietCap);
    expect(ab).not.toEqual(ba);
  });
});

describe('tập các tập con và xâu nhị phân', () => {
  it('có 2^n tập con, liệt kê theo xâu nhị phân 00…0 → 11…1', () => {
    const X = ['a', 'b', 'c'];
    const P = tapCon(X);
    expect(P).toHaveLength(8);
    expect(P.map(vietTapHuuHan)).toEqual(['∅', '{c}', '{b}', '{b, c}', '{a}', '{a, c}', '{a, b}', '{a, b, c}']);
    expect(tapCon([]).map(vietTapHuuHan)).toEqual(['∅']);
    expect(tapCon(['1', '2', '3', '4', '5'])).toHaveLength(32);
  });
  it('mã nhị phân là song ánh giữa P(X) và các xâu độ dài n', () => {
    const X = ['a', 'b', 'c', 'd'];
    expect(maNhiPhan(X, ['b', 'd'])).toBe('0101');
    expect(tuMa(X, '0101')).toEqual(['b', 'd']);
    const all = tapCon(X).map((S) => maNhiPhan(X, S));
    expect(new Set(all).size).toBe(16);
    for (const S of tapCon(X)) expect(tuMa(X, maNhiPhan(X, S))).toEqual(S);
  });
});
