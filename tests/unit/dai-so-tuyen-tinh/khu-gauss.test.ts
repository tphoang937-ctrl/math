import { describe, expect, it } from 'vitest';
import { tuSo, sangSo } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/ma-tran';
import { ps, toText } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';
import { apDung, moTaPhep, khuGauss, laBacThang, laBacThangRutGon, phanLoaiNghiem } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/khu-gauss';

describe('ba phép biến đổi sơ cấp hàng', () => {
  const M = tuSo([
    [1, 2],
    [3, 4],
  ]);
  it('đổi chỗ, nhân, cộng bội – không sửa ma trận gốc', () => {
    expect(sangSo(apDung(M, { loai: 'doi-cho', i: 0, j: 1 }))).toEqual([
      [3, 4],
      [1, 2],
    ]);
    expect(sangSo(apDung(M, { loai: 'nhan', i: 1, k: ps(1, 2) }))).toEqual([
      [1, 2],
      [1.5, 2],
    ]);
    expect(sangSo(apDung(M, { loai: 'cong', i: 1, j: 0, k: ps(-3) }))).toEqual([
      [1, 2],
      [0, -2],
    ]);
    expect(sangSo(M)).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });
  it('cấm nhân một hàng với 0 và cộng bội của chính nó', () => {
    expect(() => apDung(M, { loai: 'nhan', i: 0, k: ps(0) })).toThrow(/khác 0/);
    expect(() => apDung(M, { loai: 'cong', i: 0, j: 0, k: ps(1) })).toThrow(/hai hàng khác nhau/);
  });
  it('mô tả phép biến đổi bằng LaTeX, đánh số hàng từ 1', () => {
    expect(moTaPhep({ loai: 'doi-cho', i: 0, j: 2 })).toBe('h_1 \\leftrightarrow h_3');
    expect(moTaPhep({ loai: 'nhan', i: 1, k: ps(-1, 2) })).toBe('h_2 \\to -\\frac{1}{2}h_2');
    expect(moTaPhep({ loai: 'cong', i: 1, j: 0, k: ps(-3) })).toBe('h_2 \\to h_2 - 3h_1');
    expect(moTaPhep({ loai: 'cong', i: 2, j: 0, k: ps(1) })).toBe('h_3 \\to h_3 + h_1');
    expect(moTaPhep({ loai: 'cong', i: 2, j: 1, k: ps(2, 3) })).toBe('h_3 \\to h_3 + \\frac{2}{3}h_2');
  });
});

describe('khử Gauss từng bước', () => {
  it('đưa về bậc thang, mỗi bước ghi lại phép biến đổi và ma trận sau bước đó', () => {
    const A = tuSo([
      [2, 1, -1, 8],
      [-3, -1, 2, -11],
      [-2, 1, 2, -3],
    ]);
    const r = khuGauss(A);
    expect(laBacThang(r.ketQua)).toBe(true);
    expect(r.cotTruc).toEqual([0, 1, 2]);
    // tính lại từ đầu bằng các phép đã ghi phải ra đúng kết quả từng bước
    let M = A;
    for (const b of r.buoc) {
      M = apDung(M, b.phep);
      expect(sangSo(M)).toEqual(sangSo(b.maTran));
    }
  });
  it('ưu tiên phần tử trụ bằng ±1 (đổi hàng lên trên) như khi làm tay', () => {
    const r = khuGauss(tuSo([[2, 3, -2, 5, -1], [1, -2, 3, 2, 2], [3, 5, -1, 1, 1]]));
    expect(r.buoc[0]!.phep).toEqual({ loai: 'doi-cho', i: 0, j: 1 });
  });
  it('Gauss–Jordan cho bậc thang rút gọn (khớp SymPy rref)', () => {
    const r = khuGauss(tuSo([[2, 3, -2, 5, -1], [1, -2, 3, 2, 2], [3, 5, -1, 1, 1]]), { rutGon: true });
    expect(laBacThangRutGon(r.ketQua)).toBe(true);
    expect(r.ketQua.map((h) => h.map(toText))).toEqual([
      ['1', '0', '0', '37/9', '−2/9'],
      ['0', '1', '0', '−25/9', '5/9'],
      ['0', '0', '1', '−23/9', '10/9'],
    ]);
  });
  it('giới hạn cột trụ (dùng cho [A | I])', () => {
    const r = khuGauss(tuSo([[1, 2, 1, 0], [2, 4, 0, 1]]), { rutGon: true, soCotTruc: 2 });
    expect(r.cotTruc).toEqual([0]);
  });
  it('ma trận không: không có bước nào', () => {
    const r = khuGauss(tuSo([[0, 0], [0, 0]]));
    expect(r.buoc).toEqual([]);
    expect(r.cotTruc).toEqual([]);
  });
});

describe('nhận dạng bậc thang', () => {
  it('bậc thang và bậc thang rút gọn', () => {
    expect(laBacThang(tuSo([[1, 2, 3], [0, 0, 4], [0, 0, 0]]))).toBe(true);
    expect(laBacThang(tuSo([[0, 1], [1, 0]]))).toBe(false);
    expect(laBacThang(tuSo([[0, 0], [1, 0]]))).toBe(false);
    expect(laBacThangRutGon(tuSo([[1, 2, 0], [0, 0, 1]]))).toBe(true);
    expect(laBacThangRutGon(tuSo([[1, 2, 3], [0, 0, 1]]))).toBe(false);
    expect(laBacThangRutGon(tuSo([[2, 0], [0, 1]]))).toBe(false);
  });
});

describe('phân loại nghiệm từ ma trận bổ sung', () => {
  it('nghiệm duy nhất', () => {
    const k = phanLoaiNghiem(tuSo([[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]));
    expect(k.loai).toBe('duy-nhat');
    if (k.loai === 'duy-nhat') expect(k.x.map(toText)).toEqual(['2', '3', '−1']);
  });
  it('vô nghiệm khi có hàng (0 ... 0 | c ≠ 0)', () => {
    const k = phanLoaiNghiem(tuSo([[1, 1, 2], [2, 2, 5]]));
    expect(k.loai).toBe('vo-nghiem');
    expect(k.hangA).toBe(1);
    expect(k.hangBoSung).toBe(2);
  });
  it('vô số nghiệm: ẩn tự do, nghiệm riêng và cơ sở nghiệm thuần nhất', () => {
    // x + 2y - z = 3, 2x + 4y + z = 3, 3x + 6y = 6  →  x = 2 - 2t, y = t, z = -1
    const k = phanLoaiNghiem(tuSo([[1, 2, -1, 3], [2, 4, 1, 3], [3, 6, 0, 6]]));
    expect(k.loai).toBe('vo-so');
    if (k.loai === 'vo-so') {
      expect(k.anTuDo).toEqual([1]);
      expect(k.nghiemRieng.map(toText)).toEqual(['2', '0', '−1']);
      expect(k.coSo.map((v) => v.map(toText))).toEqual([['−2', '1', '0']]);
    }
  });
});
