import { describe, expect, it } from 'vitest';
import { tenBoLuyen, soCuaId } from '../../src/lib/thuc-chien';

describe('bộ luyện ẩn danh', () => {
  it('tên hiển thị theo số thứ tự, không có thông tin đề', () => {
    expect(tenBoLuyen('bo-003')).toBe('Bộ luyện 3');
    expect(tenBoLuyen('giai-tich-1/bo-012')).toBe('Bộ luyện 12');
  });
  it('số trong id để sắp xếp', () => {
    expect(soCuaId('m/tc-0010')).toBe(10);
    expect(['m/tc-0010', 'm/tc-0002'].sort((a, b) => soCuaId(a) - soCuaId(b))).toEqual(['m/tc-0002', 'm/tc-0010']);
  });
});
