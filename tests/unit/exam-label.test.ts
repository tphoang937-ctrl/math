import { describe, expect, it } from 'vitest';
import { examLabel } from '../../src/lib/exam-label';

const de = { loai_ky_thi: 'cuoi-ky' as const, nam_hoc: '2024-2025' };

describe('examLabel', () => {
  it('đủ thông tin', () => {
    expect(examLabel({ ...de, hoc_ky: 2, ma_de: '02' }, 'Cấu trúc rời rạc', { so_cau: 3 })).toBe(
      'Cuối kỳ Cấu trúc rời rạc HK2 2024-2025, đề 02, câu 3',
    );
  });
  it('học kỳ hè và câu con', () => {
    expect(examLabel({ ...de, hoc_ky: 3, ma_de: '01' }, 'Giải tích 1', { so_cau: 1, y: 'b' })).toBe(
      'Cuối kỳ Giải tích 1 HK hè 2024-2025, đề 01, câu 1b',
    );
  });
  it('thiếu học kỳ: bỏ phần học kỳ', () => {
    expect(examLabel({ ...de, ma_de: '01' }, 'Giải tích 1')).toBe('Cuối kỳ Giải tích 1 2024-2025, đề 01');
  });
  it('thiếu mã đề: bỏ phần đề', () => {
    expect(examLabel({ ...de, hoc_ky: 1 }, 'Giải tích 1', { so_cau: 2 })).toBe('Cuối kỳ Giải tích 1 HK1 2024-2025, câu 2');
  });
  it('thiếu cả hai, không in giá trị giả', () => {
    const s = examLabel({ ...de }, 'Giải tích 1', { so_cau: 2 });
    expect(s).toBe('Cuối kỳ Giải tích 1 2024-2025, câu 2');
    expect(s).not.toMatch(/undefined|null|HK\b/);
  });
});
