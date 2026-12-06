/** Điều hướng giữa các môn (thanh chuyển môn trên đầu trang, liên kết môn trước/sau) và trang Lộ trình nhóm theo môn, chương. */
import { describe, expect, it } from 'vitest';
import { baiTheoChuong, monHienTai, monLienQuan, nhomMon } from '../../src/lib/dieu-huong';

const mon = (id: string, nhom: string, ten = id) => ({ id, nhom, ten });

describe('nhomMon', () => {
  it('nhóm theo thứ tự nhóm cố định, giữ thứ tự môn, bỏ nhóm rỗng; nhóm lạ vào "Khác" ở cuối', () => {
    const g = nhomMon([mon('gt1', 'giai-tich'), mon('cst', 'nen-tang'), mon('gt2', 'giai-tich'), mon('x', 'nhom-moi')]);
    expect(g.map((n) => [n.ten, n.mon.map((m) => m.id)])).toEqual([
      ['Nền tảng', ['cst']],
      ['Giải tích', ['gt1', 'gt2']],
      ['Khác', ['x']],
    ]);
  });
});

describe('monHienTai', () => {
  it('nhận ra môn từ trang bài, trang môn, trang luyện đề', () => {
    expect(monHienTai('/math/bai/giai-tich-1/gioi-han/lien-tuc/', '/math', ['giai-tich-1'])).toBe('giai-tich-1');
    expect(monHienTai('/math/mon/xac-suat/', '/math', ['xac-suat'])).toBe('xac-suat');
    expect(monHienTai('/math/de-thi/xac-suat/bo-001/', '/math', ['xac-suat'])).toBe('xac-suat');
  });
  it('trang chung hoặc môn không tồn tại: null', () => {
    expect(monHienTai('/math/tien-do/', '/math', ['xac-suat'])).toBeNull();
    expect(monHienTai('/math/de-thi/', '/math', ['xac-suat'])).toBeNull();
    expect(monHienTai('/math/mon/khong-co/', '/math', ['xac-suat'])).toBeNull();
  });
});

describe('monLienQuan', () => {
  it('môn cần học trước và môn học tiếp theo, suy ra từ cạnh phụ thuộc giữa các môn, theo thứ tự môn', () => {
    const edges: [string, string][] = [['cst', 'gt1'], ['gt1', 'gt2'], ['cst', 'gt2'], ['gt1', 'xs']];
    expect(monLienQuan('gt1', edges, ['cst', 'gt1', 'gt2', 'xs'])).toEqual({ truoc: ['cst'], sau: ['gt2', 'xs'] });
    expect(monLienQuan('gt2', edges, ['cst', 'gt1', 'gt2', 'xs'])).toEqual({ truoc: ['cst', 'gt1'], sau: [] });
  });
});

describe('baiTheoChuong', () => {
  const l = (chapter: string, chapterName: string, id: string, written: boolean) => ({ id, chapter, chapterName, title: id, written });
  it('nhóm bài theo chương, giữ thứ tự; đếm bài có nội dung', () => {
    const g = baiTheoChuong([l('c1', 'Chương 1', 'a', true), l('c1', 'Chương 1', 'b', false), l('c2', 'Chương 2', 'c', false)]);
    expect(g).toEqual([
      { chuong: 'c1', ten: 'Chương 1', bai: [expect.objectContaining({ id: 'a' }), expect.objectContaining({ id: 'b' })], coNoiDung: 1 },
      { chuong: 'c2', ten: 'Chương 2', bai: [expect.objectContaining({ id: 'c' })], coNoiDung: 0 },
    ]);
  });
});
