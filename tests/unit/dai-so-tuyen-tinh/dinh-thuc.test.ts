import { describe, expect, it } from 'vitest';
import {
  dienTichCoDau,
  dinhThucBangKhu,
  goiYKhaiTrien,
  khaiTrien,
  phanBu,
  phanBuDaiSo,
  sarrus,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/dinh-thuc';
import { dinhThuc, sangSo, tuSo } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/ma-tran';
import { toNumber } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

// Định thức D1 của đề giữa kỳ Sư phạm Toán 2021-2022 (SymPy: 130)
const D1 = tuSo([
  [2, -1, 3, 2],
  [-2, 3, -2, 1],
  [2, -1, -2, 4],
  [4, -3, -2, -1],
]);
const A3 = tuSo([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 10],
]);

describe('phần bù', () => {
  it('bỏ hàng i, cột j', () => {
    expect(sangSo(phanBu(A3, 0, 1))).toEqual([
      [4, 6],
      [7, 10],
    ]);
  });
  it('phần bù đại số mang dấu (−1)^(i+j)', () => {
    // M_12 = 4·10 − 6·7 = −2, dấu (−1)^(1+2) = −1
    expect(toNumber(phanBuDaiSo(A3, 0, 1))).toBe(2);
    expect(toNumber(phanBuDaiSo(A3, 0, 0))).toBe(5 * 10 - 6 * 8);
  });
});

describe('khai triển Laplace', () => {
  it('khai triển theo mọi hàng và mọi cột đều ra cùng định thức', () => {
    for (let k = 0; k < 4; k++) {
      expect(toNumber(khaiTrien(D1, { hang: k }).tong)).toBe(130);
      expect(toNumber(khaiTrien(D1, { cot: k }).tong)).toBe(130);
    }
    expect(toNumber(dinhThuc(D1))).toBe(130);
  });
  it('mỗi số hạng = phần tử · dấu · định thức con', () => {
    const { soHang } = khaiTrien(A3, { hang: 0 });
    expect(soHang.map((s) => s.dau)).toEqual([1, -1, 1]);
    expect(soHang.map((s) => toNumber(s.dinhThucCon))).toEqual([2, -2, -3]);
    expect(soHang.map((s) => toNumber(s.giaTri))).toEqual([2, 4, -9]);
  });
  it('gợi ý hàng/cột có nhiều số 0 nhất (hoà thì ưu tiên hàng)', () => {
    const B = tuSo([
      [1, 0, 2],
      [3, 0, 4],
      [5, 6, 0],
    ]);
    expect(goiYKhaiTrien(B)).toEqual({ cot: 1 });
    expect(goiYKhaiTrien(A3)).toEqual({ hang: 0 });
  });
});

describe('Sarrus', () => {
  it('ba tích đường chéo chính trừ ba tích đường chéo phụ', () => {
    const s = sarrus(A3);
    expect(s.duong.map(toNumber)).toEqual([50, 84, 96]);
    expect(s.am.map(toNumber)).toEqual([105, 48, 80]);
    expect(toNumber(s.tong)).toBe(-3);
  });
  it('báo lỗi nếu không phải ma trận 3×3', () => {
    expect(() => sarrus(D1)).toThrow(/3×3/);
  });
});

describe('định thức bằng biến đổi về tam giác', () => {
  it('đổi chỗ hàng thì đổi dấu; kết quả = dấu · tích đường chéo', () => {
    const B = tuSo([
      [0, 2, 1],
      [1, 1, 1],
      [2, 0, 3],
    ]);
    const r = dinhThucBangKhu(B);
    expect(r.buoc[0]!.phep.loai).toBe('doi-cho');
    expect(r.buoc[0]!.dau).toBe(-1);
    expect(r.dau).toBe(-1);
    // ma trận cuối là tam giác trên
    r.tamGiac.forEach((h, i) => h.forEach((x, j) => j < i && expect(toNumber(x)).toBe(0)));
    expect(toNumber(r.giaTri)).toBe(toNumber(dinhThuc(B)));
    expect(r.cheo.map(toNumber)).toEqual(r.tamGiac.map((h, i) => toNumber(h[i]!)));
  });
  it('khớp với khai triển trên đề thi cấp 4', () => {
    expect(toNumber(dinhThucBangKhu(D1).giaTri)).toBe(130);
  });
  it('ma trận suy biến cho 0', () => {
    expect(toNumber(dinhThucBangKhu(tuSo([[1, 2, 3], [2, 4, 7], [3, 6, 10]])).giaTri)).toBe(0);
  });
});

describe('diện tích có dấu', () => {
  it('bằng định thức của ma trận cột [u v]', () => {
    expect(dienTichCoDau([2, 0], [1, 3])).toBe(6);
    expect(dienTichCoDau([1, 3], [2, 0])).toBe(-6);
    expect(dienTichCoDau([1, 2], [-2, -4])).toBe(0);
  });
});
