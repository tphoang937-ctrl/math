import { describe, expect, it } from 'vitest';
import {
  bieuDienTuyenTinh,
  coSoKhongGianNghiem,
  coSoTuHe,
  laDocLap,
  quanHePhuThuoc,
  toHop,
  toaDoTheoCoSo,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/khong-gian';
import { tuSo } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/ma-tran';
import { ps, toNumber } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

const so = (v: { t: bigint; m: bigint }[]) => v.map(toNumber);

// Câu 3 đề cuối kỳ 2023-2024: hệ véc-tơ trong R⁴ (SymPy: hạng 3, cột trụ 1, 2, 3; 2a₁ − 2a₂ + a₃ + a₄ = 0)
const HE = tuSo([
  [2, -1, 2, 1],
  [3, 2, -1, 4],
  [1, 3, 6, -1],
  [1, 3, -12, 7],
]);

describe('tổ hợp tuyến tính', () => {
  it('tính c₁v₁ + … + cₖvₖ', () => {
    const v = tuSo([
      [1, 2],
      [3, -1],
    ]);
    expect(so(toHop(v, [ps(2), ps(-1)]))).toEqual([-1, 5]);
  });
  it('biểu diễn b qua hệ: thuộc span, có hệ số; không thuộc thì báo', () => {
    const v = tuSo([
      [1, 0, 1],
      [0, 1, 1],
    ]);
    const r = bieuDienTuyenTinh(v, tuSo([[2, 3, 5]])[0]!);
    expect(r.thuoc).toBe(true);
    if (r.thuoc) {
      expect(so(r.heSo)).toEqual([2, 3]);
      expect(r.duyNhat).toBe(true);
    }
    expect(bieuDienTuyenTinh(v, tuSo([[1, 1, 1]])[0]!).thuoc).toBe(false);
  });
  it('hệ phụ thuộc: biểu diễn không duy nhất', () => {
    const r = bieuDienTuyenTinh(HE, tuSo([[0, 0, 0, 0]])[0]!);
    expect(r.thuoc && r.duyNhat).toBe(false);
  });
});

describe('độc lập tuyến tính', () => {
  it('nhận biết hệ độc lập / phụ thuộc', () => {
    expect(laDocLap(tuSo([[1, 2], [3, 4]]))).toBe(true);
    expect(laDocLap(tuSo([[1, 2], [2, 4]]))).toBe(false);
    expect(laDocLap(HE)).toBe(false);
    // ba vectơ trong R² luôn phụ thuộc
    expect(laDocLap(tuSo([[1, 0], [0, 1], [1, 1]]))).toBe(false);
  });
  it('tìm một quan hệ phụ thuộc không tầm thường', () => {
    const c = quanHePhuThuoc(HE)!;
    expect(c.some((x) => x.t !== 0n)).toBe(true);
    expect(so(toHop(HE, c))).toEqual([0, 0, 0, 0]);
    expect(quanHePhuThuoc(tuSo([[1, 2], [3, 4]]))).toBeNull();
  });
});

describe('cơ sở và số chiều', () => {
  it('cơ sở của span chọn từ hệ ban đầu (cột trụ)', () => {
    expect(coSoTuHe(HE)).toEqual({ chiSo: [0, 1, 2], soChieu: 3 });
  });
  it('toạ độ theo cơ sở (câu 3 đề cuối kỳ 2024-2025)', () => {
    const B = tuSo([
      [-1, 3, 1],
      [1, -2, 1],
      [1, -1, 2],
    ]);
    expect(so(toaDoTheoCoSo(B, tuSo([[2, -2, 1]])[0]!))).toEqual([-3, -6, 5]);
  });
  it('toạ độ: báo lỗi nếu hệ không phải cơ sở', () => {
    expect(() => toaDoTheoCoSo(tuSo([[1, 2], [2, 4]]), tuSo([[1, 1]])[0]!)).toThrow(/cơ sở/);
  });
  it('cơ sở không gian nghiệm của hệ thuần nhất: số chiều = số ẩn − hạng', () => {
    const A = tuSo([
      [1, 0, -2, 0],
      [0, 1, -1, 2],
    ]);
    const cs = coSoKhongGianNghiem(A);
    expect(cs.length).toBe(2);
    cs.forEach((v) => {
      expect(A.map((h) => h.reduce((s, x, j) => s + toNumber(x) * toNumber(v[j]!), 0))).toEqual([0, 0]);
    });
    expect(cs.map(so)).toEqual([
      [2, 1, 1, 0],
      [0, -2, 0, 1],
    ]);
  });
});

describe('viết tổ hợp tuyến tính dạng LaTeX', () => {
  it('bỏ hệ số 0, hệ số 1 và −1 không ghi số, số âm dùng dấu trừ', async () => {
    const { toHopTex } = await import('../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/khong-gian');
    expect(toHopTex([ps(-1), ps(-1), ps(1)], ['v_1', 'v_2', 'v_3'])).toBe('-v_1 - v_2 + v_3');
    expect(toHopTex([ps(2), ps(0), ps(-3, 2)], ['a', 'b', 'c'])).toBe('2a - \\frac{3}{2}c');
    expect(toHopTex([ps(0), ps(0)], ['a', 'b'])).toBe('0');
  });
});

describe('quy bộ hệ số về số nguyên', () => {
  it('nhân bội chung nhỏ nhất của mẫu, chia ước chung lớn nhất của tử', async () => {
    const { heSoNguyen } = await import('../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/khong-gian');
    expect(so(heSoNguyen([ps(-1, 2), ps(-1, 2), ps(1)]))).toEqual([-1, -1, 2]);
    expect(so(heSoNguyen([ps(2, 3), ps(4, 9), ps(0)]))).toEqual([3, 2, 0]);
    expect(so(heSoNguyen([ps(4), ps(-6)]))).toEqual([2, -3]);
  });
});
