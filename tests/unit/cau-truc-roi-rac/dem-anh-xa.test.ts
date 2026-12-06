import { describe, expect, it } from 'vitest';
import { lietKeAnhXa, thongKeAnhXa, soHangToanAnh } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/dem-anh-xa';
import { demDonAnh, demToanAnh } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/anh-xa';

describe('liệt kê mọi ánh xạ {0..m−1} → {0..n−1}', () => {
  it('có đúng n^m ánh xạ, theo thứ tự từ điển, không trùng', () => {
    const ds = lietKeAnhXa(2, 3);
    expect(ds).toHaveLength(9);
    expect(ds[0]).toEqual([0, 0]);
    expect(ds[1]).toEqual([0, 1]);
    expect(ds[8]).toEqual([2, 2]);
    expect(new Set(ds.map((f) => f.join(','))).size).toBe(9);
  });
  it('m = 0 hoặc n = 0 là trường hợp biên', () => {
    expect(lietKeAnhXa(0, 3)).toEqual([[]]);
    expect(lietKeAnhXa(2, 0)).toEqual([]);
  });
});

describe('thống kê đơn, toàn, song ánh bằng liệt kê', () => {
  it('khớp công thức với mọi 1 ≤ m, n ≤ 4', () => {
    for (let m = 1; m <= 4; m++)
      for (let n = 1; n <= 4; n++) {
        const t = thongKeAnhXa(m, n);
        expect(t.tong).toBe(n ** m);
        expect(t.don).toBe(demDonAnh(m, n));
        expect(t.toan).toBe(demToanAnh(m, n));
        expect(t.song).toBe(m === n ? t.don : 0);
      }
  });
  it('một số giá trị quen thuộc: 2 → 3 có 6 đơn ánh, 4 → 3 có 36 toàn ánh, 3 → 3 có 6 song ánh', () => {
    expect(thongKeAnhXa(2, 3).don).toBe(6);
    expect(thongKeAnhXa(4, 3).toan).toBe(36);
    expect(thongKeAnhXa(3, 3).song).toBe(6);
  });
});

describe('các số hạng của công thức bù trừ đếm toàn ánh', () => {
  it('m = 4, n = 3: 81 − 48 + 3 − 0 = 36 (số hạng 0 không mang dấu âm)', () => {
    const s = soHangToanAnh(4, 3);
    expect(s.map((x) => x.giaTri)).toEqual([81, -48, 3, 0]);
    expect(s.map((x) => x.toHop)).toEqual([1, 3, 3, 1]);
    expect(s.reduce((a, x) => a + x.giaTri, 0)).toBe(36);
  });
});
