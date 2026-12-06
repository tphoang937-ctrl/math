import { describe, it, expect } from 'vitest';
import { countSamples, listSamples, formulaLatex } from '../../../src/components/tuong-tac/xac-suat/lib/to-hop';

describe('bốn cách lấy k phần tử từ n phần tử', () => {
  it('đếm đúng công thức', () => {
    expect(countSamples(5, 3, { ordered: true, replace: false })).toBe(60); // A_5^3
    expect(countSamples(5, 3, { ordered: false, replace: false })).toBe(10); // C_5^3
    expect(countSamples(5, 3, { ordered: true, replace: true })).toBe(125); // 5^3
    expect(countSamples(5, 3, { ordered: false, replace: true })).toBe(35); // C_7^3
    expect(countSamples(3, 5, { ordered: false, replace: false })).toBe(0);
    expect(countSamples(4, 0, { ordered: false, replace: false })).toBe(1);
  });
  it('liệt kê khớp số đếm và không trùng', () => {
    for (const ordered of [true, false])
      for (const replace of [true, false]) {
        const xs = listSamples(4, 2, { ordered, replace });
        expect(xs.length).toBe(countSamples(4, 2, { ordered, replace }));
        expect(new Set(xs.map((x) => x.join(','))).size).toBe(xs.length);
      }
  });
  it('không thứ tự thì mỗi bộ được liệt kê ở dạng tăng dần', () => {
    expect(listSamples(3, 2, { ordered: false, replace: false })).toEqual([[1, 2], [1, 3], [2, 3]]);
    expect(listSamples(2, 2, { ordered: false, replace: true })).toEqual([[1, 1], [1, 2], [2, 2]]);
  });
  it('có thứ tự, không lặp: liệt kê theo thứ tự từ điển', () => {
    expect(listSamples(3, 2, { ordered: true, replace: false })).toEqual([[1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2]]);
  });
  it('giới hạn số bộ liệt kê để không treo trình duyệt', () => {
    expect(listSamples(10, 6, { ordered: true, replace: true }, 50).length).toBe(50);
  });
  it('công thức hiển thị', () => {
    expect(formulaLatex(5, 3, { ordered: true, replace: false })).toContain('A_{5}^{3}');
    expect(formulaLatex(5, 3, { ordered: false, replace: true })).toContain('C_{7}^{3}');
  });
  it('không hoàn lại mà k > n: công thức ghi bằng 0, không viết giai thừa của số âm', () => {
    for (const ordered of [true, false]) {
      const tex = formulaLatex(4, 6, { ordered, replace: false });
      expect(tex).toMatch(/= 0/);
      expect(tex).not.toContain('(4-6)');
    }
  });
});
