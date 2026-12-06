/**
 * Thanh mục lục bài học: trích đầu mục từ cây nội dung (plugin rehype), id neo ổn định, scrollspy, đếm tiến độ.
 * Viết trước khi có src/lib/muc-luc.ts và src/lib/rehype-muc-luc.ts (TDD).
 */
import { describe, expect, it } from 'vitest';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { VFile } from 'vfile';
import type {} from 'mdast-util-mdx'; // khai báo kiểu nút MDX cho passThrough
import { demXong, mucDangDoc, slugMucLuc, type MucLuc } from '../../src/lib/muc-luc';
import rehypeMucLuc from '../../src/lib/rehype-muc-luc';

const MDX_NODES = ['mdxFlowExpression', 'mdxJsxFlowElement', 'mdxJsxTextElement', 'mdxTextExpression', 'mdxjsEsm'] as const;

type Node = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: Node[] };

/** Chạy giống pipeline MDX của Astro (remark-mdx + remark-math → hast), rồi plugin mục lục. */
async function chay(mdx: string) {
  const file = new VFile({ value: mdx, path: 'bai.mdx' });
  const proc = unified().use(remarkParse).use(remarkMdx).use(remarkMath).use(remarkRehype, { passThrough: [...MDX_NODES] }).use(rehypeMucLuc);
  const tree = (await proc.run(proc.parse(file), file)) as Node;
  const astro = (file.data as { astro?: { frontmatter?: { mucLuc?: MucLuc[] } } }).astro;
  return { tree, mucLuc: astro?.frontmatter?.mucLuc ?? [] };
}

function idsDauMuc(n: Node, out: string[] = []): string[] {
  if (n.type === 'element' && /^h[1-6]$/.test(n.tagName!)) out.push(String(n.properties?.id));
  for (const c of n.children ?? []) idsDauMuc(c, out);
  return out;
}

const BAI_CHUAN = `import X from './x';

## Trực giác

Ý tưởng.

## Minh hoạ tương tác

<DoThiHam bieu_thuc={["x^2"]} />

## Định nghĩa

<DinhNghia>

Nội dung.

</DinhNghia>

### Thuật toán Gauss–Jordan tìm $A^{-1}$

Các bước.

<ViDu tieu_de="ví dụ trong mục định nghĩa">

x

</ViDu>

## Ví dụ

<ViDu>

Một.

</ViDu>

<ViDu tieu_de="hai">

Hai.

</ViDu>

## Bài tập

<BaiTap id="bt-1" muc="nhan-biet">

Đề.

<LoiGiai>

Giải.

</LoiGiai>

</BaiTap>

<BaiTap id="bt-2" muc="van-dung">

Đề 2.

</BaiTap>

## Thực chiến

<ThucChien />

## Sai lầm thường gặp

<SaiLam>

Sai.

</SaiLam>
`;

describe('slugMucLuc: id neo ASCII, bỏ dấu tiếng Việt', () => {
  it.each([
    ['Trực giác', 'truc-giac'],
    ['Minh hoạ tương tác', 'minh-hoa-tuong-tac'],
    ['Minh họa tương tác', 'minh-hoa-tuong-tac'],
    ['Định nghĩa', 'dinh-nghia'],
    ['Ví dụ', 'vi-du'],
    ['Bài tập', 'bai-tap'],
    ['Thực chiến', 'thuc-chien'],
    ['Sai lầm thường gặp', 'sai-lam-thuong-gap'],
    ['Nguồn tham khảo', 'nguon-tham-khao'],
    ['Thuật toán Gauss–Jordan tìm A^{-1}', 'thuat-toan-gauss-jordan-tim-a-1'],
    ['  Đơn điệu   và cực trị!  ', 'don-dieu-va-cuc-tri'],
  ])('%s → %s', (vao, ra) => {
    expect(slugMucLuc(vao)).toBe(ra);
  });
  it('chuỗi dạng tổ hợp (NFD) cho cùng kết quả', () => {
    expect(slugMucLuc('Định nghĩa'.normalize('NFD'))).toBe('dinh-nghia');
  });
  it('không còn chữ nào thì dùng "muc"', () => {
    expect(slugMucLuc('$$ — $$')).toBe('muc');
  });
});

describe('rehypeMucLuc: trích mục lục từ cây nội dung', () => {
  it('bài theo mẫu: 7 mục cấp 2 đúng thứ tự, mục cấp 3 nằm sau mục cha', async () => {
    const { mucLuc } = await chay(BAI_CHUAN);
    expect(mucLuc.map((m) => [m.cap, m.id])).toEqual([
      [2, 'truc-giac'],
      [2, 'minh-hoa-tuong-tac'],
      [2, 'dinh-nghia'],
      [3, 'thuat-toan-gauss-jordan-tim-a-1'],
      [2, 'vi-du'],
      [2, 'bai-tap'],
      [2, 'thuc-chien'],
      [2, 'sai-lam-thuong-gap'],
    ]);
  });

  it('gắn id lên chính thẻ đầu mục để nhảy neo', async () => {
    const { tree } = await chay(BAI_CHUAN);
    expect(idsDauMuc(tree)).toEqual([
      'truc-giac',
      'minh-hoa-tuong-tac',
      'dinh-nghia',
      'thuat-toan-gauss-jordan-tim-a-1',
      'vi-du',
      'bai-tap',
      'thuc-chien',
      'sai-lam-thuong-gap',
    ]);
  });

  it('nhãn giữ nguyên chữ của đầu mục, công thức tách riêng để vẽ bằng KaTeX', async () => {
    const { mucLuc } = await chay(BAI_CHUAN);
    expect(mucLuc[1].nhan).toEqual([{ loai: 'chu', gia_tri: 'Minh hoạ tương tác' }]);
    expect(mucLuc[3].nhan).toEqual([
      { loai: 'chu', gia_tri: 'Thuật toán Gauss–Jordan tìm ' },
      { loai: 'tex', gia_tri: 'A^{-1}' },
    ]);
  });

  it('đếm ví dụ chỉ ở mục Ví dụ; bài tập và Thực chiến ở mục chứa chúng', async () => {
    const { mucLuc } = await chay(BAI_CHUAN);
    const theo = Object.fromEntries(mucLuc.map((m) => [m.id, m]));
    expect(theo['vi-du'].viDu).toBe(2);
    expect(theo['dinh-nghia'].viDu).toBe(0);
    expect(theo['bai-tap'].baiTap).toEqual(['bt-1', 'bt-2']);
    expect(theo['vi-du'].baiTap).toEqual([]);
    expect(theo['thuc-chien'].thucChien).toBe(true);
    expect(theo['bai-tap'].thucChien).toBe(false);
  });

  it('bài tập nằm dưới mục cấp 3 vẫn tính cho mục cấp 2 chứa nó', async () => {
    const { mucLuc } = await chay('## Bài tập\n\n### Phần A\n\n<BaiTap id="bt-1" muc="nhan-biet">\n\nx\n\n</BaiTap>\n\n### Phần B\n\n<BaiTap id="bt-2" muc="nhan-biet">\n\ny\n\n</BaiTap>\n');
    expect(mucLuc[0].baiTap).toEqual(['bt-1', 'bt-2']);
  });

  it('bài thiếu mục hay đổi thứ tự: chỉ liệt kê mục có thật, theo thứ tự trong bài, không lỗi', async () => {
    const { mucLuc } = await chay('## Ví dụ\n\nx\n\n## Trực giác\n\ny\n');
    expect(mucLuc.map((m) => m.id)).toEqual(['vi-du', 'truc-giac']);
    expect((await chay('Chỉ có một đoạn văn.')).mucLuc).toEqual([]);
  });

  it('đầu mục trùng tên được id không trùng (thêm -2, -3)', async () => {
    const { mucLuc } = await chay('## Ví dụ\n\na\n\n### Ví dụ\n\nb\n\n## Ví dụ\n\nc\n');
    expect(mucLuc.map((m) => m.id)).toEqual(['vi-du', 'vi-du-2', 'vi-du-3']);
  });

  it('không trùng id của bài tập hay thành phần khác trong bài', async () => {
    const { mucLuc } = await chay('## Bt 1\n\n<BaiTap id="bt-1" muc="nhan-biet">\n\nx\n\n</BaiTap>\n');
    expect(mucLuc[0].id).toBe('bt-1-2');
  });

  it('id neo ổn định: thêm bài tập, ví dụ không làm đổi id đầu mục', async () => {
    const truoc = (await chay(BAI_CHUAN)).mucLuc.map((m) => m.id);
    const them = BAI_CHUAN.replace('## Thực chiến', '<BaiTap id="bt-3" muc="van-dung-cao">\n\nĐề 3.\n\n</BaiTap>\n\n## Thực chiến').replace(
      '## Bài tập',
      '<ViDu>\n\nBa.\n\n</ViDu>\n\n## Bài tập',
    );
    const sau = await chay(them);
    expect(sau.mucLuc.map((m) => m.id)).toEqual(truoc);
    expect(sau.mucLuc.find((m) => m.id === 'bai-tap')!.baiTap).toEqual(['bt-1', 'bt-2', 'bt-3']);
  });

  it('đầu mục nằm trong thẻ thành phần được id ASCII nhưng không vào mục lục', async () => {
    const { tree, mucLuc } = await chay('## Ví dụ\n\n<ViDu>\n\n### Ví dụ\n\nx\n\n</ViDu>\n');
    expect(mucLuc.map((m) => m.id)).toEqual(['vi-du']);
    expect(idsDauMuc(tree)).toEqual(['vi-du', 'vi-du-2']);
  });

  it('không trùng id viết tay trong thẻ JSX (<h2 id>)', async () => {
    const { mucLuc } = await chay('<h2 id="rieng">Riêng</h2>\n\n## Riêng\n');
    expect(mucLuc.map((m) => m.id)).toEqual(['rieng-2']);
  });
});

describe('mucDangDoc: scrollspy', () => {
  const vt = [
    { id: 'a', top: -500 },
    { id: 'b', top: -20 },
    { id: 'c', top: 300 },
  ];
  it('mục đang đọc là mục cuối cùng đã cuộn qua ngưỡng', () => {
    expect(mucDangDoc(vt, 100)).toBe('b');
    expect(mucDangDoc(vt, 320)).toBe('c');
  });
  it('chưa tới mục nào thì không có', () => {
    expect(mucDangDoc([{ id: 'a', top: 400 }], 100)).toBeNull();
    expect(mucDangDoc([], 100)).toBeNull();
  });
  it('cuộn chạm đáy trang thì là mục cuối (mục cuối ngắn không bao giờ chạm ngưỡng)', () => {
    expect(mucDangDoc(vt, 100, true)).toBe('c');
  });
});

describe('demXong: số bài tập đã làm được', () => {
  it('đếm bài có solved, bỏ qua bài thiếu hoặc chưa làm được', () => {
    const ex = { 'x#bt-1': { solved: true }, 'x#bt-2': { solved: false }, 'khac#bt-3': { solved: true } };
    expect(demXong(['x#bt-1', 'x#bt-2', 'x#bt-3'], ex)).toBe(1);
    expect(demXong([], ex)).toBe(0);
  });
});
