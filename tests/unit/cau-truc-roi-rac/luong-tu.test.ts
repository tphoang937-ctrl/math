import { describe, expect, it } from 'vitest';
import { danhGia, LUONG_TU, PRESET_LUONG_TU, taoBang, type DangLuongTu } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/luong-tu';

// bang[i][j] = P(x_i, y_j)
const B = (rows: string[]) => rows.map((r) => [...r].map((c) => c === '1'));

describe('đánh giá mệnh đề có hai lượng từ trên bảng P(x, y)', () => {
  // x\y: mỗi x có y làm P đúng, nhưng không cột nào đúng hết
  const cheo = B(['100', '010', '001']);

  it('∀x∃y đúng nhưng ∃y∀x sai: thứ tự lượng từ quan trọng', () => {
    const a = danhGia(cheo, '∀x∃y');
    expect(a.dung).toBe(true);
    expect(a.nhanChung).toEqual([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }]);
    const b = danhGia(cheo, '∃y∀x');
    expect(b.dung).toBe(false);
    expect(b.nhanChung).toEqual([]);
  });

  it('∀x∀y: chỉ ra ô phản ví dụ đầu tiên', () => {
    const r = danhGia(B(['11', '10']), '∀x∀y');
    expect(r.dung).toBe(false);
    expect(r.phanViDu).toEqual([{ x: 1, y: 1 }]);
    expect(danhGia(B(['11', '11']), '∀x∀y').dung).toBe(true);
  });

  it('∃x∃y: nhân chứng là ô đúng đầu tiên; bảng toàn 0 thì sai', () => {
    expect(danhGia(B(['00', '01']), '∃x∃y')).toMatchObject({ dung: true, nhanChung: [{ x: 1, y: 1 }] });
    expect(danhGia(B(['00', '00']), '∃x∃y').dung).toBe(false);
  });

  it('∃x∀y tìm các hàng toàn 1; ∀y∃x xét từng cột', () => {
    const g = B(['011', '111', '001']);
    expect(danhGia(g, '∃x∀y')).toMatchObject({ dung: true, nhanChung: [{ x: 1 }] });
    const c = danhGia(B(['01', '00']), '∀y∃x');
    expect(c.dung).toBe(false);
    expect(c.phanViDu).toEqual([{ y: 0 }]);
  });

  it('∀x∃y sai: chỉ ra các hàng toàn 0', () => {
    const r = danhGia(B(['10', '00', '00']), '∀x∃y');
    expect(r.dung).toBe(false);
    expect(r.phanViDu).toEqual([{ x: 1 }, { x: 2 }]);
  });

  it('quan hệ kéo theo giữa các dạng luôn đúng trên mọi bảng 2×2', () => {
    const all: DangLuongTu[] = [...LUONG_TU];
    expect(all).toHaveLength(6);
    for (let m = 0; m < 16; m++) {
      const g = [
        [Boolean(m & 1), Boolean(m & 2)],
        [Boolean(m & 4), Boolean(m & 8)],
      ];
      const v = (d: DangLuongTu) => danhGia(g, d).dung;
      if (v('∃x∀y')) expect(v('∀y∃x')).toBe(true);
      if (v('∃y∀x')) expect(v('∀x∃y')).toBe(true);
      if (v('∀x∀y')) expect(v('∃x∀y') && v('∃y∀x')).toBe(true);
      if (v('∀x∃y') || v('∀y∃x')) expect(v('∃x∃y')).toBe(true);
    }
  });
});

describe('preset vị từ', () => {
  it('x < y trên {1,2,3}: ∀x∃y sai (x = 3), ∃x∀y sai', () => {
    const p = PRESET_LUONG_TU['nho-hon']!;
    const g = taoBang(p);
    expect(g).toEqual(B(['011', '001', '000']));
    expect(danhGia(g, '∀x∃y').dung).toBe(false);
    expect(danhGia(g, '∀y∃x').dung).toBe(false);
  });

  it('x + y = 4 trên {1,2,3}: ∀x∃y đúng, ∃y∀x sai', () => {
    const g = taoBang(PRESET_LUONG_TU['tong-bang-4']!);
    expect(danhGia(g, '∀x∃y').dung).toBe(true);
    expect(danhGia(g, '∃y∀x').dung).toBe(false);
  });

  it('x ≤ y trên {1,2,3}: ∃x∀y đúng (x = 1)', () => {
    const g = taoBang(PRESET_LUONG_TU['nho-hon-bang']!);
    expect(danhGia(g, '∃x∀y')).toMatchObject({ dung: true, nhanChung: [{ x: 0 }] });
  });
});
