/** Dữ liệu fixture cho test e2e (tests/fixtures/noi-dung) phải hợp lệ theo đúng bộ kiểm tra nội dung thật. */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { checkContent, type Files } from '../../scripts/lib/kiem-tra.ts';

const root = join(import.meta.dirname, '../fixtures/noi-dung');

function walk(p: string, out: Files) {
  if (statSync(p).isDirectory()) for (const f of readdirSync(p)) walk(join(p, f), out);
  else out[`src/content/${relative(root, p).split(sep).join('/')}`] = readFileSync(p, 'utf8');
}

describe('fixture nội dung cho e2e', () => {
  const files: Files = {};
  walk(root, files);
  it('có môn, bài, nguồn, bộ luyện có và không có thời gian', () => {
    expect(Object.keys(files)).toEqual(
      expect.arrayContaining([
        'src/content/mon/e2e-mau.yaml',
        'src/content/nguon/e2e-mau.yaml',
        'src/content/bai/e2e-mau/chuong-mau/bai-mau.mdx',
        'src/content/de-thi/e2e-mau/bo-001.yaml',
        'src/content/de-thi/e2e-mau/bo-002.yaml',
        'src/content/cau-thi/e2e-mau/tc-0001.mdx',
      ]),
    );
  });
  it('không có lỗi hay cảnh báo theo kiem-tra-noi-dung', () => {
    const problems = checkContent(files).map((p) => `${p.file}: ${p.message}`);
    expect(problems).toEqual([]);
  });
});
