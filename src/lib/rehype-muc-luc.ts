/**
 * Plugin rehype cho thanh mục lục bài học. Chạy TRƯỚC rehype-katex (lúc đó công thức dòng còn là
 * <code class="math-inline">, lấy được mã TeX gốc).
 *
 *  - Gắn id neo ASCII ổn định (src/lib/muc-luc.ts: slugMucLuc) cho mọi thẻ đầu mục h1–h6 chưa có id:
 *    id chỉ phụ thuộc chữ của đầu mục (và thứ tự các đầu mục trùng tên), không đổi khi thêm bài tập, ví dụ;
 *    không trùng id có sẵn trong bài (id của <BaiTap>…) và id "nguon-tham-khao" của trang.
 *  - Trích mục lục từ các đầu mục cấp 2, 3 ở thân bài (không tính đầu mục nằm trong thẻ thành phần),
 *    kèm số <ViDu> (ở mục Ví dụ), id các <BaiTap> và cờ có <ThucChien /> của từng mục cấp 2.
 *    Kết quả ghi vào frontmatter của plugin (`mucLuc`), trang bài học đọc qua `remarkPluginFrontmatter`.
 *
 * Không cần sửa bài: bài thiếu mục nào thì mục lục không có mục đó.
 */
import { capId, chuNhan, ID_NGUON, slugMucLuc, type DoanNhan, type MucLuc } from './muc-luc.ts';

interface Nut {
  type: string;
  tagName?: string;
  name?: string | null;
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: Nut[];
}

const DAU_MUC = /^h([1-6])$/;

const lop = (n: Nut): string[] => {
  const c = n.properties?.className;
  return Array.isArray(c) ? c.map(String) : typeof c === 'string' ? c.split(/\s+/) : [];
};

const laJsx = (n: Nut) => n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement';

function thuocTinh(n: Nut, ten: string): string | undefined {
  const a = n.attributes?.find((x) => x.type === 'mdxJsxAttribute' && x.name === ten);
  return typeof a?.value === 'string' ? a.value : undefined;
}

/** Chữ của đầu mục, tách công thức dòng (remark-math: code.math-inline) thành đoạn TeX. */
function nhanCua(n: Nut): DoanNhan[] {
  const out: DoanNhan[] = [];
  const them = (loai: DoanNhan['loai'], gia_tri: string) => {
    const cuoi = out[out.length - 1];
    if (loai === 'chu' && cuoi?.loai === 'chu') cuoi.gia_tri += gia_tri;
    else out.push({ loai, gia_tri });
  };
  const di = (x: Nut) => {
    if (x.type === 'text') them('chu', x.value ?? '');
    else if (x.type === 'element' && lop(x).includes('math-inline')) them('tex', chuCua(x).trim());
    else if (x.type === 'element' || laJsx(x)) (x.children ?? []).forEach(di);
  };
  (n.children ?? []).forEach(di);
  // gọn khoảng trắng ở hai đầu và giữa các từ
  const gon = out.map((d) => (d.loai === 'chu' ? { ...d, gia_tri: d.gia_tri.replace(/\s+/g, ' ') } : d));
  if (gon[0]?.loai === 'chu') gon[0].gia_tri = gon[0].gia_tri.trimStart();
  const cuoi = gon[gon.length - 1];
  if (cuoi?.loai === 'chu') cuoi.gia_tri = cuoi.gia_tri.trimEnd();
  return gon.filter((d) => d.gia_tri !== '');
}

function chuCua(n: Nut): string {
  return n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(chuCua).join('');
}

/** Mọi id có sẵn trong bài (thuộc tính id của thẻ thành phần, id của phần tử HTML). */
function idCoSan(n: Nut, out: Set<string>) {
  if (laJsx(n)) {
    const id = thuocTinh(n, 'id');
    if (id) out.add(id);
  } else if (n.type === 'element' && typeof n.properties?.id === 'string') out.add(n.properties.id);
  (n.children ?? []).forEach((c) => idCoSan(c, out));
}

export function rehypeMucLuc() {
  return (tree: Nut, file: { data: Record<string, unknown> }) => {
    const daDung = new Set<string>([ID_NGUON]);
    idCoSan(tree, daDung);
    const thanBai = new Set(tree.children ?? []);
    const mucLuc: MucLuc[] = [];
    let mucCap2: MucLuc | undefined;

    const di = (n: Nut) => {
      const cap = n.type === 'element' ? DAU_MUC.exec(n.tagName ?? '') : null;
      if (cap) {
        const nhan = nhanCua(n);
        n.properties ??= {};
        if (typeof n.properties.id !== 'string') n.properties.id = capId(slugMucLuc(chuNhan(nhan)), daDung);
        const so = Number(cap[1]);
        if (thanBai.has(n) && (so === 2 || so === 3)) {
          const muc: MucLuc = { cap: so, id: n.properties.id as string, nhan, viDu: 0, baiTap: [], thucChien: false };
          mucLuc.push(muc);
          if (so === 2) mucCap2 = muc;
        }
        return;
      }
      if (laJsx(n) && mucCap2) {
        if (n.name === 'ViDu' && mucCap2.id.startsWith('vi-du')) mucCap2.viDu++;
        if (n.name === 'ThucChien') mucCap2.thucChien = true;
        if (n.name === 'BaiTap') {
          const id = thuocTinh(n, 'id');
          if (id) mucCap2.baiTap.push(id);
          return; // không đếm bài tập lồng trong bài tập
        }
      }
      (n.children ?? []).forEach(di);
    };
    di(tree);

    const astro = ((file.data.astro ??= {}) as { frontmatter?: Record<string, unknown> });
    astro.frontmatter ??= {};
    astro.frontmatter.mucLuc = mucLuc;
  };
}

export default rehypeMucLuc;
