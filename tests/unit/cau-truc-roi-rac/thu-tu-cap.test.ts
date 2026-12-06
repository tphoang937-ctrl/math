import { describe, expect, it } from 'vitest';
import { docPhanTu, THU_TU, hasse, phanTichThuTu } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/thu-tu-cap';

const ten = (A: string[], ds: number[] | undefined) => (ds ?? []).map((i) => A[i]);

describe('đọc danh sách phần tử', () => {
  it('số nguyên dương và cặp số', () => {
    expect(docPhanTu('4, 6, 8, 12', 'so')).toEqual({ ds: [[4], [6], [8], [12]] });
    expect(docPhanTu('(1, 2), (3,4) (2 ,5)', 'cap')).toEqual({ ds: [[1, 2], [3, 4], [2, 5]] });
  });
  it('báo lỗi khi sai dạng hoặc trùng phần tử', () => {
    expect(docPhanTu('4, x', 'so').loi).toBeTruthy();
    expect(docPhanTu('(1, 2), (1, 2)', 'cap').loi).toMatch(/trùng/);
  });
  it('quan hệ (a ≤ c và b | d) trên ℕ*×ℕ*: từ chối thành phần ≤ 0 (nếu không sẽ ra "Hasse" có chu trình)', () => {
    expect(docPhanTu('(1, 2), (1, -2)', 'cap', 'le-chia').loi).toMatch(/nguyên dương/);
    expect(docPhanTu('(1, 0), (2, 3)', 'cap', 'le-chia').loi).toMatch(/nguyên dương/);
    expect(docPhanTu('(1, 2), (2, 4)', 'cap', 'le-chia')).toEqual({ ds: [[1, 2], [2, 4]] });
    // quan hệ tích trên ℤ×ℤ vẫn nhận số âm
    expect(docPhanTu('(1, -2), (0, 3)', 'cap', 'tich').ds).toBeTruthy();
  });
});

describe('quan hệ thứ tự có sẵn', () => {
  const le = (id: string) => THU_TU.find((t) => t.id === id)!.le;
  it('chia hết, tích (≤, ≤), (≤, |), từ điển', () => {
    expect(le('chia-het')([4], [12])).toBe(true);
    expect(le('chia-het')([8], [12])).toBe(false);
    expect(le('tich')([3, 5], [6, 4])).toBe(false);
    expect(le('le-chia')([2, 3], [10, 12])).toBe(true);
    expect(le('le-chia')([4, 6], [7, 9])).toBe(false);
    expect(le('tu-dien')([1, 9], [2, 0])).toBe(true);
    expect(le('tu-dien')([2, 1], [2, 0])).toBe(false);
  });
});

describe('phân tích tập con hữu hạn A (đề thi)', () => {
  it('A = {4, 6, 8, 12} với quan hệ chia hết: không min, không max, inf = 2, sup = 24', () => {
    const A = ['4', '6', '8', '12'];
    const r = phanTichThuTu('chia-het', [[4], [6], [8], [12]]);
    expect(r.nhoNhat).toBeUndefined();
    expect(r.lonNhat).toBeUndefined();
    expect(ten(A, r.toiTieu)).toEqual(['4', '6']);
    expect(ten(A, r.toiDai)).toEqual(['8', '12']);
    expect(r.inf).toEqual([2]);
    expect(r.sup).toEqual([24]);
    expect(r.toanPhan).toBe(false);
  });

  it('A = {(2,3), (4,6), (7,9), (10,12)} với (a ≤ c và b | d): min = (2,3), không max, sup = (10, 36)', () => {
    const r = phanTichThuTu('le-chia', [[2, 3], [4, 6], [7, 9], [10, 12]]);
    expect(r.nhoNhat).toBe(0);
    expect(r.lonNhat).toBeUndefined();
    expect(r.toiDai).toEqual([2, 3]);
    expect(r.inf).toEqual([2, 3]);
    expect(r.sup).toEqual([10, 36]);
  });

  it('A = {(3,5), (6,4), (9,15), (12,20)} với thứ tự tích trên Z × Z: max = (12,20), không min, inf = (3,4)', () => {
    const r = phanTichThuTu('tich', [[3, 5], [6, 4], [9, 15], [12, 20]]);
    expect(r.lonNhat).toBe(3);
    expect(r.nhoNhat).toBeUndefined();
    expect(r.toiTieu).toEqual([0, 1]);
    expect(r.inf).toEqual([3, 4]);
    expect(r.sup).toEqual([12, 20]);
  });

  it('thứ tự từ điển là toàn phần: sup = max, inf = min', () => {
    const r = phanTichThuTu('tu-dien', [[2, 1], [1, 9], [2, 0]]);
    expect(r.toanPhan).toBe(true);
    expect(r.nhoNhat).toBe(1);
    expect(r.lonNhat).toBe(0);
    expect(r.sup).toEqual([2, 1]);
    expect(r.inf).toEqual([1, 9]);
  });
});

describe('cạnh của biểu đồ Hasse', () => {
  it('chỉ nối cặp phủ trực tiếp', () => {
    // 2 | 4 | 8, 2 | 6; cạnh 2–8 bị bỏ vì đi qua 4
    const e = hasse('chia-het', [[2], [4], [6], [8]]);
    expect(e).toEqual([[0, 1], [0, 2], [1, 3]]);
  });
});

describe('THU_TU: công thức TeX', () => {
  it('chỉ dùng ký tự ASCII (KaTeX chế độ strict không nhận chữ Việt có dấu trong công thức)', () => {
    for (const t of THU_TU) expect(t.tex).toMatch(/^[\x20-\x7e]*$/);
  });
});
