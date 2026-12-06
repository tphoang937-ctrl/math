import { describe, expect, it } from 'vitest';
import { contentRoots, contentPatterns, entryId, FIXTURE_ROOT } from '../../src/lib/content-roots';

describe('thư mục nội dung', () => {
  it('mặc định chỉ có src/content (bản build thật không chứa dữ liệu test)', () => {
    expect(contentRoots({})).toEqual(['src/content']);
  });
  it('NOI_DUNG_THU=1 thêm thư mục fixture của test', () => {
    expect(contentRoots({ NOI_DUNG_THU: '1' })).toEqual(['src/content', FIXTURE_ROOT]);
    expect(FIXTURE_ROOT).toBe('tests/fixtures/noi-dung');
  });
  it('mẫu glob cho từng collection', () => {
    expect(contentPatterns('mon', '*.yaml', { NOI_DUNG_THU: '1' })).toEqual([
      'src/content/mon/*.yaml',
      'tests/fixtures/noi-dung/mon/*.yaml',
    ]);
  });
  it('id bỏ thư mục gốc, tên collection và phần mở rộng', () => {
    expect(entryId('src/content/bai/giai-tich-1/gioi-han/gioi-han-ham-so.mdx')).toBe('giai-tich-1/gioi-han/gioi-han-ham-so');
    expect(entryId('tests/fixtures/noi-dung/de-thi/e2e-mau/gk-2023-2024.yaml')).toBe('e2e-mau/gk-2023-2024');
    expect(entryId('src/content/mon/giai-tich-1.yaml')).toBe('giai-tich-1');
  });
});
