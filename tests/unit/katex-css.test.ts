/**
 * Công thức trong bài do rehype-katex dựng sẵn lúc build, còn CSS lấy từ gói katex (src/layouts/Base.astro).
 * Hai bên phải cùng phiên bản: KaTeX 0.19 đổi tên lớp (inner → katex-inner, base → katex-base…), lệch phiên bản
 * thì dấu ≠ (gạch chéo chồng lên dấu =) hiện thành "/=".
 */
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

const require = createRequire(import.meta.url);
const versionOf = (pkgJson: string) => (JSON.parse(readFileSync(pkgJson, 'utf8')) as { version: string }).version;

describe('KaTeX: HTML dựng sẵn khớp CSS', () => {
  it('rehype-katex dùng cùng phiên bản katex với file CSS được nạp', () => {
    const cssKatex = versionOf(require.resolve('katex/package.json'));
    const rehypeDir = join(dirname(require.resolve('katex/package.json')), '..', 'rehype-katex');
    const rehypeKatexKatex = versionOf(require.resolve('katex/package.json', { paths: [rehypeDir] }));
    expect(rehypeKatexKatex).toBe(cssKatex);
  });

  it('dấu ≠ dùng lớp có trong katex.min.css', async () => {
    const html = String(
      await unified()
        .use(remarkParse)
        .use(remarkMath)
        .use(remarkRehype)
        .use(rehypeKatex)
        .use(rehypeStringify)
        .process('$a \\ne b$'),
    );
    const css = readFileSync(require.resolve('katex/dist/katex.min.css'), 'utf8');
    // lớp bọc gạch chéo nằm chồng (rlap > inner) phải được CSS định vị tuyệt đối
    const inner = /class="rlap"><span class="[^"]*"[^>]*><\/span><span class="([^"]+)"/.exec(html)?.[1];
    expect(inner).toBeDefined();
    expect(css).toContain(`.rlap>.${inner}{position:absolute}`);
  });
});
