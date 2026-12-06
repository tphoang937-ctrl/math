/**
 * Đánh số ví dụ và bài tập lúc build (src/lib/rehype-danh-so.ts): "Ví dụ 1, 2…", "Bài tập 1, 2…"
 * mà bài viết không phải ghi số. Viết trước khi có plugin (TDD).
 */
import { describe, expect, it } from 'vitest';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { VFile } from 'vfile';
import type {} from 'mdast-util-mdx';
import rehypeDanhSo from '../../src/lib/rehype-danh-so';

const MDX_NODES = ['mdxFlowExpression', 'mdxJsxFlowElement', 'mdxJsxTextElement', 'mdxTextExpression', 'mdxjsEsm'] as const;
type Attr = { type: string; name?: string; value?: unknown };
type Node = { type: string; name?: string; attributes?: Attr[]; children?: Node[] };

async function chay(mdx: string) {
  const file = new VFile({ value: mdx, path: 'bai.mdx' });
  const proc = unified().use(remarkParse).use(remarkMdx).use(remarkMath).use(remarkRehype, { passThrough: [...MDX_NODES] }).use(rehypeDanhSo);
  return (await proc.run(proc.parse(file), file)) as Node;
}

/** [tên thẻ, giá trị thuộc tính so] theo thứ tự trong cây */
function so(n: Node, out: [string, unknown][] = []): [string, unknown][] {
  if (n.type === 'mdxJsxFlowElement' && (n.name === 'ViDu' || n.name === 'BaiTap')) {
    const a = n.attributes?.find((x) => x.name === 'so');
    out.push([n.name, a?.value]);
  }
  for (const c of n.children ?? []) so(c, out);
  return out;
}

describe('rehype-danh-so', () => {
  it('đánh số ViDu và BaiTap theo thứ tự, mỗi loại một dãy riêng', async () => {
    const t = await chay(`## Định nghĩa

<ViDu>

a

</ViDu>

## Ví dụ

<ViDu tieu_de="b">

b

</ViDu>

## Bài tập

<BaiTap id="bt-1" muc="nhan-biet">

x

</BaiTap>

### Nhóm hai

<BaiTap id="bt-2" muc="thong-hieu">

y

</BaiTap>
`);
    expect(so(t)).toEqual([
      ['ViDu', '1'],
      ['ViDu', '2'],
      ['BaiTap', '1'],
      ['BaiTap', '2'],
    ]);
  });

  it('không ghi đè số do bài viết tự đặt, không đếm thẻ lồng trong bài tập', async () => {
    const t = await chay(`<BaiTap id="bt-1" muc="nhan-biet" so="7">

<ViDu>

lồng

</ViDu>

</BaiTap>

<ViDu>

ngoài

</ViDu>
`);
    expect(so(t)).toEqual([
      ['BaiTap', '7'],
      ['ViDu', undefined],
      ['ViDu', '1'],
    ]);
  });
});
