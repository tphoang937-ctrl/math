import { describe, expect, it } from 'vitest';
import { daoChieu, datAnh, duongDi, hop, nhanPhanLoai } from '../../../src/components/tuong-tac/co-so-toan/lib/anh-xa';

// Ánh xạ giữa tập hữu hạn X = {0..m−1} → Y = {0..n−1} cho bởi mảng f, f[x] = ảnh của x.
describe('ánh xạ hợp g ∘ f', () => {
  it('(g ∘ f)(x) = g(f(x))', () => {
    const f = [1, 0, 1]; // X có 3 phần tử, Y có 2
    const g = [2, 0]; // Z có 3 phần tử
    expect(hop(f, g)).toEqual([0, 2, 0]);
  });
  it('hợp với ánh xạ đồng nhất không đổi ánh xạ', () => {
    const f = [2, 0, 1];
    expect(hop(f, [0, 1, 2])).toEqual(f);
    expect(hop([0, 1, 2], f)).toEqual(f);
  });
  it('nói chung g ∘ f ≠ f ∘ g', () => {
    const f = [1, 1, 2];
    const g = [0, 2, 2];
    expect(hop(f, g)).toEqual([2, 2, 2]);
    expect(hop(g, f)).toEqual([1, 2, 2]);
  });
  it('tính kết hợp: h ∘ (g ∘ f) = (h ∘ g) ∘ f', () => {
    const f = [1, 0, 2, 2];
    const g = [3, 1, 0];
    const h = [1, 1, 0, 2];
    expect(hop(hop(f, g), h)).toEqual(hop(f, hop(g, h)));
  });
});

describe('đổi ảnh của một phần tử', () => {
  it('trả về ánh xạ mới, không sửa mảng cũ', () => {
    const f = [0, 0, 1];
    const f2 = datAnh(f, 1, 2);
    expect(f2).toEqual([0, 2, 1]);
    expect(f).toEqual([0, 0, 1]);
  });
});

describe('đường đi x → f(x) → g(f(x))', () => {
  it('trả về ba chỉ số của đường đi', () => {
    expect(duongDi([1, 0, 1], [2, 0], 2)).toEqual([2, 1, 0]);
  });
});

describe('nhãn phân loại', () => {
  it('bốn trường hợp', () => {
    expect(nhanPhanLoai(3, 3, [2, 0, 1])).toBe('song ánh');
    expect(nhanPhanLoai(2, 3, [0, 2])).toBe('đơn ánh, không toàn ánh');
    expect(nhanPhanLoai(3, 2, [0, 1, 1])).toBe('toàn ánh, không đơn ánh');
    expect(nhanPhanLoai(3, 3, [0, 0, 1])).toBe('không đơn ánh, không toàn ánh');
  });
});

describe('đảo chiều mũi tên', () => {
  it('song ánh: đảo chiều được một ánh xạ, chính là ánh xạ ngược', () => {
    const f = [2, 0, 1]; // 0↦2, 1↦0, 2↦1
    const r = daoChieu(3, f);
    expect(r.laAnhXa).toBe(true);
    expect(r.nguoc).toEqual([1, 2, 0]);
    expect(hop(f, r.nguoc!)).toEqual([0, 1, 2]); // f⁻¹ ∘ f = id_X
    expect(hop(r.nguoc!, f)).toEqual([0, 1, 2]); // f ∘ f⁻¹ = id_Y
  });
  it('không đơn ánh: một phần tử của Y nhận hai mũi tên ngược', () => {
    const r = daoChieu(3, [0, 0, 1]);
    expect(r.laAnhXa).toBe(false);
    expect(r.nguoc).toBeNull();
    expect(r.thua).toEqual([0]);
    expect(r.taoAnh[0]).toEqual([0, 1]);
    expect(r.thieu).toEqual([2]);
  });
  it('không toàn ánh: phần tử của Y không có mũi tên ngược', () => {
    const r = daoChieu(3, [0, 2]);
    expect(r.thieu).toEqual([1]);
    expect(r.thua).toEqual([]);
    expect(r.laAnhXa).toBe(false);
  });
  it('danh sách cặp đảo chiều [y, x]', () => {
    expect(daoChieu(2, [1, 0]).cap).toEqual([
      [1, 0],
      [0, 1],
    ]);
  });
});
