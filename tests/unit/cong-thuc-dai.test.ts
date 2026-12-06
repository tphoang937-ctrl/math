/**
 * Công thức dòng dài (không có chỗ ngắt, ví dụ bọc trong \big( … \big)) làm cả trang cuộn ngang trên điện thoại.
 * Plugin rehype bọc công thức dòng dài trong span.cong-thuc-dai (tự cuộn ngang); công thức ngắn và công thức khối giữ nguyên.
 */
import { describe, expect, it } from 'vitest';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import rehypeCongThucDai from '../../src/lib/rehype-cong-thuc-dai.mjs';

const html = async (md: string) =>
  String(await unified().use(remarkParse).use(remarkMath).use(remarkRehype).use(rehypeKatex).use(rehypeCongThucDai).use(rehypeStringify).process(md));

const DAI = '\\forall \\varepsilon > 0,\\ \\exists \\delta > 0,\\ \\forall x:\\ \\big(0 < |x| < \\delta \\Rightarrow |f(x)| < \\varepsilon\\big)';

describe('rehypeCongThucDai', () => {
  it('bọc công thức dòng dài trong khung tự cuộn', async () => {
    const out = await html(`Định nghĩa: $${DAI}$.`);
    expect(out).toMatch(/<span class="cong-thuc-dai"><span class="katex">/);
  });
  it('không bọc công thức dòng ngắn', async () => {
    expect(await html('Cho $x^2 + 1$.')).not.toContain('cong-thuc-dai');
  });
  it('không bọc công thức khối (đã tự cuộn)', async () => {
    expect(await html(`$$\n${DAI}\n$$`)).not.toContain('cong-thuc-dai');
  });
  it('đi cả vào bên trong thẻ thành phần MDX (<ViDu>, <BaiTap>…)', async () => {
    const inner = await unified().use(remarkParse).use(remarkMath).use(remarkRehype).use(rehypeKatex).run(
      unified().use(remarkParse).use(remarkMath).parse(`Cho $${DAI}$.`),
    );
    const tree = { type: 'root', children: [{ type: 'mdxJsxFlowElement', name: 'ViDu', attributes: [], children: (inner as { children: unknown[] }).children }] };
    rehypeCongThucDai()(tree as never);
    expect(JSON.stringify(tree)).toContain('cong-thuc-dai');
  });
});
