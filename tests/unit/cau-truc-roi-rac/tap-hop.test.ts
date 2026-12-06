import { describe, expect, it } from 'vitest';
import { parseTapHop, mien, tenMien, bangPhan, demTapCon } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/tap-hop';

// Miền (vùng) của biểu đồ Venn 3 tập: chỉ số k = 4a + 2b + c, a = 1 nếu thuộc A …
const M = (s: string, n = 3) => mien(parseTapHop(s), n);

describe('biểu thức tập hợp', () => {
  it('các phép toán cơ bản trên hai tập', () => {
    // vùng của 2 tập: k = 2a + b: 0 ngoài cả hai, 1 chỉ B, 2 chỉ A, 3 cả hai
    expect(M('A ∪ B', 2)).toEqual([1, 2, 3]);
    expect(M('A ∩ B', 2)).toEqual([3]);
    expect(M('A \\ B', 2)).toEqual([2]);
    expect(M('A Δ B', 2)).toEqual([1, 2]);
    expect(M("A'", 2)).toEqual([0, 1]);
    expect(M('¬(A ∪ B)', 2)).toEqual([0]);
  });

  it('cú pháp ASCII và độ ưu tiên: bù > giao > hợp, hiệu, hiệu đối xứng (trái sang phải)', () => {
    expect(M('A u B n C')).toEqual(M('A ∪ (B ∩ C)'));
    expect(M('A - B - C')).toEqual(M('(A \\ B) \\ C'));
    expect(M("(A n B)'")).toEqual(M("A' ∪ B'"));
  });

  it('luật De Morgan và phân phối đúng; một "luật" sai bị phát hiện', () => {
    expect(M("(A ∪ B)'")).toEqual(M("A' ∩ B'"));
    expect(M('A ∩ (B ∪ C)')).toEqual(M('(A ∩ B) ∪ (A ∩ C)'));
    expect(M('A \\ (B ∪ C)')).toEqual(M('(A \\ B) ∩ (A \\ C)'));
    expect(M('A \\ (B ∩ C)')).not.toEqual(M('(A \\ B) ∩ (A \\ C)'));
    expect(M('(A ∪ B) \\ (A ∩ B)')).toEqual(M('(A \\ B) ∪ (B \\ A)'));
  });

  it('tập rỗng và tập vũ trụ', () => {
    expect(M('A ∩ ∅')).toEqual([]);
    expect(M('A ∪ U')).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('báo lỗi tên tập ngoài A, B, C hoặc thiếu ngoặc', () => {
    expect(() => parseTapHop('A ∪ D')).toThrow();
    expect(() => parseTapHop('(A ∪ B')).toThrow();
  });

  it('tên vùng và bảng thuộc', () => {
    expect(tenMien(5, 3)).toBe("A ∩ B' ∩ C");
    expect(bangPhan(parseTapHop('A ∩ B'), 2)).toEqual([false, false, false, true]);
  });
});

describe('đếm', () => {
  it('số tập con của tập n phần tử', () => {
    expect(demTapCon(0)).toBe(1);
    expect(demTapCon(5)).toBe(32);
  });
});
