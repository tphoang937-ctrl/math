import { describe, expect, it } from 'vitest';
import { tuSo, sangSo, nhanMaTran, congMaTran, nhanVoiSo, chuyenVi, dinhThuc, hang, nghichDao, donVi, bangNhau, toTexMaTran } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/ma-tran';
import { ps } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

describe('phép toán ma trận', () => {
  // Đề giữa kỳ 2023-2024, câu 1 (giá trị kỳ vọng tính bằng SymPy)
  const A = tuSo([
    [-1, 3, -2],
    [2, 0, 3],
  ]);
  const B = tuSo([
    [1, 3],
    [2, -1],
    [0, -5],
  ]);
  it('nhân ma trận theo quy tắc hàng × cột', () => {
    expect(sangSo(nhanMaTran(A, B))).toEqual([
      [5, 4],
      [2, -9],
    ]);
    expect(sangSo(nhanMaTran(B, A))).toEqual([
      [5, 3, 7],
      [-4, 6, -7],
      [-10, 0, -15],
    ]);
  });
  it('báo lỗi khi cỡ không khớp', () => {
    expect(() => nhanMaTran(A, A)).toThrow(/cỡ/);
    expect(() => congMaTran(A, B)).toThrow(/cỡ/);
  });
  it('cộng, nhân số, chuyển vị', () => {
    expect(sangSo(congMaTran(A, chuyenVi(B)))).toEqual([
      [0, 5, -2],
      [5, -1, -2],
    ]);
    expect(sangSo(nhanVoiSo(ps(-2), A))).toEqual([
      [2, -6, 4],
      [-4, 0, -6],
    ]);
  });
  it('ma trận đơn vị và so sánh', () => {
    const I = donVi(3);
    expect(bangNhau(nhanMaTran(B, donVi(2)), B)).toBe(true);
    expect(sangSo(I)).toEqual([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
  });
});

describe('định thức, hạng, nghịch đảo', () => {
  it('định thức', () => {
    expect(sangSo([[dinhThuc(tuSo([[7]]))]])).toEqual([[7]]);
    expect(sangSo([[dinhThuc(tuSo([[3, -4], [-1, 2]]))]])).toEqual([[2]]);
    expect(sangSo([[dinhThuc(tuSo([[1, 2, 3], [0, 1, 4], [5, 6, 0]]))]])).toEqual([[1]]);
    // Đề giữa kỳ 2024-2025, câu 2: ma trận 4×4 suy biến
    expect(sangSo([[dinhThuc(tuSo([[-2, -8, 5, 1], [3, 5, -2, 4], [1, -3, 3, 5], [-3, 1, -1, 2]]))]])).toEqual([[0]]);
    expect(() => dinhThuc(tuSo([[1, 2, 3]]))).toThrow(/vuông/);
  });
  it('hạng', () => {
    expect(hang(tuSo([[2, 3, -2, 5, -1], [1, -2, 3, 2, 2], [3, 5, -1, 1, 1]]))).toBe(3);
    expect(hang(tuSo([[-2, -8, 5, 1], [3, 5, -2, 4], [1, -3, 3, 5], [-3, 1, -1, 2]]))).toBe(3);
    expect(hang(tuSo([[1, 2], [2, 4]]))).toBe(1);
    expect(hang(tuSo([[0, 0], [0, 0]]))).toBe(0);
  });
  it('nghịch đảo', () => {
    expect(sangSo(nghichDao(tuSo([[1, 2, 3], [0, 1, 4], [5, 6, 0]]))!)).toEqual([
      [-24, 18, 5],
      [20, -15, -4],
      [-5, 4, 1],
    ]);
    expect(nghichDao(tuSo([[1, 2], [2, 4]]))).toBeNull();
    const X = nghichDao(tuSo([[3, -4], [-1, 2]]))!;
    expect(sangSo(X)).toEqual([
      [1, 2],
      [0.5, 1.5],
    ]);
  });
  it('xuất LaTeX dạng pmatrix', () => {
    expect(toTexMaTran(tuSo([[1, -2], [0, 3]]))).toBe('\\begin{pmatrix} 1 & -2 \\\\ 0 & 3 \\end{pmatrix}');
  });
});
