/**
 * Chia mục dài thành tab lúc build (src/lib/rehype-chia-tab.ts), tự sinh từ cấu trúc sẵn có của bài:
 * Bài tập theo mức độ, Ví dụ theo từng ví dụ, Định nghĩa theo mục con ###. Bài không phải sửa.
 * Mục có ít hơn 3 phần tử (hoặc Bài tập chỉ một mức) thì giữ nguyên. Viết trước khi có plugin (TDD).
 */
import { describe, expect, it } from 'vitest';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { VFile } from 'vfile';
import type {} from 'mdast-util-mdx';
import rehypeMucLuc from '../../src/lib/rehype-muc-luc';
import rehypeDanhSo from '../../src/lib/rehype-danh-so';
import rehypeChiaTab from '../../src/lib/rehype-chia-tab';

const MDX_NODES = ['mdxFlowExpression', 'mdxJsxFlowElement', 'mdxJsxTextElement', 'mdxTextExpression', 'mdxjsEsm'] as const;
type Attr = { type: string; name?: string; value?: unknown };
type Node = { type: string; tagName?: string; name?: string; value?: string; properties?: Record<string, unknown>; attributes?: Attr[]; children?: Node[] };

async function chay(mdx: string) {
  const file = new VFile({ value: mdx, path: 'bai.mdx' });
  const proc = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkMath)
    .use(remarkRehype, { passThrough: [...MDX_NODES] })
    .use(rehypeMucLuc)
    .use(rehypeDanhSo)
    .use(rehypeChiaTab);
  return (await proc.run(proc.parse(file), file)) as Node;
}

const lop = (n: Node) => {
  const c = n.properties?.className;
  return Array.isArray(c) ? c.map(String) : [];
};
function tim(n: Node, f: (x: Node) => boolean, out: Node[] = []): Node[] {
  if (f(n)) out.push(n);
  for (const c of n.children ?? []) tim(c, f, out);
  return out;
}
const chu = (n: Node): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(chu).join(''));
const thuocTinh = (n: Node, ten: string) => n.attributes?.find((a) => a.name === ten)?.value;
const khungTab = (t: Node) => tim(t, (x) => x.type === 'element' && lop(x).includes('chia-tab'));
const oTab = (k: Node) => (k.children ?? []).filter((x) => x.type === 'element' && lop(x).includes('o-tab'));
const nutTab = (k: Node) => tim(k, (x) => x.type === 'element' && x.tagName === 'button' && x.properties?.dataTab !== undefined);
const idDauMuc = (t: Node) => tim(t, (x) => x.type === 'element' && /^h[1-6]$/.test(x.tagName ?? '')).map((h) => h.properties?.id);

const baiTap = (id: string, muc: string) => `<BaiTap id="${id}" muc="${muc}">\n\nĐề ${id}.\n\n<LoiGiai>\n\nGiải.\n\n</LoiGiai>\n\n</BaiTap>\n`;
const viDu = (t: string) => `<ViDu tieu_de="${t}">\n\nNội dung ${t}.\n\n</ViDu>\n`;

describe('rehype-chia-tab: Bài tập', () => {
  it('chia theo mức độ (thứ tự Nhận biết → Vận dụng cao), giữ thứ tự bài trong mỗi mức, nhãn kèm số bài', async () => {
    const t = await chay(`## Bài tập\n\n${baiTap('bt-1', 'nhan-biet')}\n${baiTap('bt-2', 'nhan-biet')}\n${baiTap('bt-3', 'thong-hieu')}\n${baiTap('bt-4', 'van-dung-cao')}\n\n## Thực chiến\n\n<ThucChien />\n`);
    const [k, ...khac] = khungTab(t);
    expect(khac).toHaveLength(0);
    expect(k.properties?.dataChiaTab).toBe('bai-tap');
    const o = oTab(k);
    expect(o.map((x) => x.properties?.dataOTab)).toEqual(['nhan-biet', 'thong-hieu', 'van-dung-cao']);
    expect(o.map((x) => tim(x, (y) => y.name === 'BaiTap').map((y) => thuocTinh(y, 'id')))).toEqual([['bt-1', 'bt-2'], ['bt-3'], ['bt-4']]);
    expect(nutTab(k).map((b) => chu(b).replace(/\s+/g, ' ').trim())).toEqual(['Nhận biết 2', 'Thông hiểu 1', 'Vận dụng cao 1']);
    // mỗi nút trỏ đúng ô (aria-controls = id ô), không trùng id có sẵn
    expect(nutTab(k).map((b) => b.properties?.ariaControls)).toEqual(o.map((x) => x.properties?.id));
    // ThucChien không bị đụng tới
    expect(tim(t, (x) => x.name === 'ThucChien')).toHaveLength(1);
  });

  it('giữ nguyên khi ít hơn 3 bài, khi chỉ một mức, hoặc khi mục có nội dung khác xen giữa (### …)', async () => {
    for (const mdx of [
      `## Bài tập\n\n${baiTap('bt-1', 'nhan-biet')}\n${baiTap('bt-2', 'van-dung')}`,
      `## Bài tập\n\n${baiTap('bt-1', 'nhan-biet')}\n${baiTap('bt-2', 'nhan-biet')}\n${baiTap('bt-3', 'nhan-biet')}`,
      `## Bài tập\n\n### Nhóm A\n\n${baiTap('bt-1', 'nhan-biet')}\n${baiTap('bt-2', 'thong-hieu')}\n### Nhóm B\n\n${baiTap('bt-3', 'van-dung')}`,
    ])
      expect(khungTab(await chay(mdx))).toHaveLength(0);
  });
});

describe('rehype-chia-tab: Ví dụ và Định nghĩa', () => {
  it('Ví dụ: mỗi ví dụ một tab "Ví dụ n"; đoạn mở đầu đứng trên thanh tab', async () => {
    const t = await chay(`## Ví dụ\n\nMở đầu mục.\n\n${viDu('a')}\n${viDu('b')}\n${viDu('c')}\n## Bài tập\n\nx\n`);
    const [k] = khungTab(t);
    expect(k.properties?.dataChiaTab).toBe('vi-du');
    expect(nutTab(k).map((b) => chu(b).trim())).toEqual(['Ví dụ 1', 'Ví dụ 2', 'Ví dụ 3']);
    expect(oTab(k).map((x) => tim(x, (y) => y.name === 'ViDu').length)).toEqual([1, 1, 1]);
    // đoạn mở đầu nằm ngoài khung tab, ngay trước nó
    const i = (t.children ?? []).indexOf(k);
    expect(chu((t.children ?? [])[i - 2] ?? { type: 'text' })).toContain('Mở đầu mục.');
  });

  it('Ví dụ: 2 ví dụ thì giữ nguyên', async () => {
    expect(khungTab(await chay(`## Ví dụ\n\n${viDu('a')}\n${viDu('b')}`))).toHaveLength(0);
  });

  it('Định nghĩa: ≥ 3 mục con ### thành tab theo mục con, nhãn là chữ của đầu mục; id neo không đổi', async () => {
    const mdx = `## Định nghĩa\n\nMở đầu.\n\n<DinhNghia>\n\nchung\n\n</DinhNghia>\n\n### Tập hợp\n\nA\n\n### Phép toán $A \\cup B$\n\nB\n\n### Khuôn chứng minh\n\nC\n\n## Ví dụ\n\nx\n`;
    const t = await chay(mdx);
    const [k] = khungTab(t);
    expect(k.properties?.dataChiaTab).toBe('dinh-nghia');
    expect(nutTab(k).map((b) => chu(b).trim())).toEqual(['Tập hợp', 'Phép toán A \\cup B', 'Khuôn chứng minh']);
    expect(oTab(k).map((x) => tim(x, (y) => y.tagName === 'h3').map((h) => h.properties?.id))).toEqual([['tap-hop'], ['phep-toan-a-cup-b'], ['khuon-chung-minh']]);
    // hộp định nghĩa chung trước mục con đầu tiên đứng ngoài tab
    expect(tim(k, (x) => x.name === 'DinhNghia')).toHaveLength(0);
    // id mọi đầu mục giữ như khi không chia tab
    const goc = unified().use(remarkParse).use(remarkMdx).use(remarkMath).use(remarkRehype, { passThrough: [...MDX_NODES] }).use(rehypeMucLuc);
    const f = new VFile({ value: mdx, path: 'b.mdx' });
    expect(idDauMuc(t)).toEqual(idDauMuc((await goc.run(goc.parse(f), f)) as Node));
  });

  it('Định nghĩa với 2 mục con thì giữ nguyên; mục khác (Trực giác…) không bao giờ chia', async () => {
    expect(khungTab(await chay(`## Định nghĩa\n\n### A\n\nx\n\n### B\n\ny\n`))).toHaveLength(0);
    expect(khungTab(await chay(`## Trực giác\n\n### A\n\nx\n\n### B\n\ny\n\n### C\n\nz\n`))).toHaveLength(0);
  });
});
