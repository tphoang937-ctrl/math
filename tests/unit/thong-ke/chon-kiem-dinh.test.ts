/** Sơ đồ chọn phép kiểm định (lib/chon-kiem-dinh.ts): đi theo câu trả lời tới đúng phép kiểm định và bài học. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CAY, diTheo, cacKetQua } from '../../../src/components/tuong-tac/thong-ke/lib/chon-kiem-dinh';

const ten = (duong: string[]) => {
  const n = diTheo(duong);
  if (n.loai !== 'ket-qua') throw new Error(`chưa tới kết quả: ${duong.join(' → ')}`);
  return n.ten;
};

describe('đi theo sơ đồ', () => {
  it('gốc là một câu hỏi', () => {
    expect(CAY.loai).toBe('cau-hoi');
    expect(diTheo([]).loai).toBe('cau-hoi');
  });
  it('so sánh trung bình', () => {
    expect(ten(['tb', 'mot', 'co'])).toBe('One-Sample T Test');
    expect(ten(['tb', 'hai', 'doc-lap', 'co'])).toBe('Independent-Samples T Test');
    expect(ten(['tb', 'hai', 'doc-lap', 'khong'])).toBe('Mann–Whitney U');
    expect(ten(['tb', 'hai', 'cap', 'co'])).toBe('Paired-Samples T Test');
    expect(ten(['tb', 'hai', 'cap', 'khong'])).toBe('Wilcoxon dấu hạng');
    expect(ten(['tb', 'nhieu', 'co'])).toBe('One-Way ANOVA');
    expect(ten(['tb', 'nhieu', 'khong'])).toBe('Kruskal–Wallis H');
  });
  it('tỉ lệ, bảng chéo, quan hệ, mô tả, tính chuẩn', () => {
    expect(ten(['ti-le', 'mot'])).toBe('Binomial Test');
    expect(ten(['ti-le', 'hai'])).toBe('So sánh hai tỉ lệ (Crosstabs 2×2)');
    expect(ten(['ti-le', 'bang'])).toBe('Kiểm định độc lập khi bình phương');
    expect(ten(['ti-le', 'phu-hop'])).toBe('Kiểm định phù hợp khi bình phương');
    expect(ten(['lien-he'])).toBe('Tương quan Pearson và hồi quy tuyến tính');
    expect(ten(['mo-ta'])).toBe('Thống kê mô tả');
    expect(ten(['chuan'])).toBe('Kiểm định phân phối chuẩn');
  });
  it('đường đi sai thì báo lỗi', () => {
    expect(() => diTheo(['tb', 'khong-co'])).toThrow();
  });
});

describe('mọi kết quả đầy đủ và trỏ tới bài có trong lộ trình', () => {
  const loTrinh = readFileSync('src/content/mon/thong-ke.yaml', 'utf8');
  const kq = cacKetQua();
  it('đủ 15 kết quả, tên không trùng', () => {
    expect(kq).toHaveLength(15);
    expect(new Set(kq.map((k) => k.ten)).size).toBe(15);
  });
  it.each(kq.map((k) => [k.ten, k] as const))('%s', (_t, k) => {
    expect(k.spss.length).toBeGreaterThan(0);
    expect(k.bang.length).toBeGreaterThan(0);
    expect(k.gia_thuyet.length).toBeGreaterThan(0);
    const [mon, chuong, bai] = k.bai.split('/');
    expect(mon).toBe('thong-ke');
    expect(loTrinh).toContain(`- id: ${chuong}`);
    expect(loTrinh).toContain(`id: ${bai},`);
  });
});
