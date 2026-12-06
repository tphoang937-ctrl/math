/**
 * Plugin rehype chia mục dài của bài học thành tab ngắn, tự sinh từ cấu trúc sẵn có (bài không phải sửa):
 *  - "## Bài tập": theo mức độ (thuộc tính `muc` của <BaiTap>), chỉ khi mục chỉ gồm các <BaiTap>.
 *  - "## Ví dụ": mỗi <ViDu> một tab "Ví dụ n" (nội dung xen sau một ví dụ đi cùng ví dụ đó).
 *  - "## Định nghĩa": theo mục con ### (đầu mục nằm trong ô của nó, id neo giữ nguyên).
 *  - "## Thực chiến": do <ThucChien /> tự chia (src/components/bai-hoc/ThucChien.astro), cùng khuôn HTML.
 * Đoạn đứng trước phần tử đầu tiên (mở đầu mục) giữ ở trên thanh tab. Không chia khi có ít hơn 3 phần tử
 * (Bài tập: thêm điều kiện ≥ 2 mức). Chạy sau rehype-muc-luc (id neo, mục lục) và rehype-danh-so (số ví dụ),
 * trước rehype-katex (nhãn tab chép công thức của đầu mục, KaTeX vẽ sau).
 *
 * Khuôn HTML (bộ điều khiển phía trình duyệt: src/lib/tab.ts). Không có JavaScript: thanh tab ẩn, mọi ô hiện.
 *   div.chia-tab[data-chia-tab=<mục>]
 *     div.thanh-tab[data-thanh-tab][hidden] > div.ds-tab[data-ds-tab][data-nhan] > button[data-tab][aria-controls]…
 *                                           + button[data-hien-tat-ca]
 *     div.o-tab#tab-<mục>-<khoá>[data-o-tab=<khoá>]…
 */
import { MUC_DO, TEN_MUC_DO, type MucDo } from './levels.ts';

interface Thuoc {
  type: string;
  name?: string;
  value?: unknown;
}
export interface Nut {
  type: string;
  tagName?: string;
  name?: string | null;
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: Thuoc[];
  children?: Nut[];
}

export const TOI_THIEU = 3;

interface O {
  khoa: string;
  nhan: Nut[];
  noiDung: Nut[];
}

const el = (tagName: string, properties: Record<string, unknown>, children: Nut[] = []): Nut => ({ type: 'element', tagName, properties, children });
const chu = (value: string): Nut => ({ type: 'text', value });
const trang = (n: Nut) => n.type === 'text' && !(n.value ?? '').trim();
const laThe = (n: Nut, ten: string) => n.type === 'mdxJsxFlowElement' && n.name === ten;
const thuocTinh = (n: Nut, ten: string) => {
  const a = n.attributes?.find((x) => x.type === 'mdxJsxAttribute' && x.name === ten);
  return typeof a?.value === 'string' ? a.value : undefined;
};
const sao = <T>(x: T): T => structuredClone(x);

/** Khung tab hoàn chỉnh (dùng chung với ThucChien.astro qua cùng tên lớp/thuộc tính). */
export function khungTab(muc: string, nhanDs: string, o: O[]): Nut {
  const id = (k: string) => `tab-${muc}-${k}`;
  return el('div', { className: ['chia-tab'], dataChiaTab: muc }, [
    el('div', { className: ['thanh-tab'], dataThanhTab: '', hidden: true }, [
      el('div', { className: ['ds-tab'], dataDsTab: '', dataNhan: nhanDs }, o.map((x) => el('button', { type: 'button', dataTab: x.khoa, ariaControls: id(x.khoa) }, x.nhan))),
      el('button', { type: 'button', className: ['hien-tat-ca'], dataHienTatCa: '' }, [chu('Hiện tất cả')]),
    ]),
    ...o.map((x) => el('div', { className: ['o-tab'], id: id(x.khoa), dataOTab: x.khoa }, x.noiDung)),
  ]);
}

/** Chia phần thân mục: [mở đầu, các ô] theo phần tử "đầu ô"; null nếu không có phần tử nào. */
function tachTheoDau(than: Nut[], laDau: (n: Nut) => boolean) {
  const dau = than.findIndex(laDau);
  if (dau < 0) return null;
  const moDau = than.slice(0, dau);
  const nhom: Nut[][] = [];
  for (const n of than.slice(dau)) {
    if (laDau(n)) nhom.push([n]);
    else nhom[nhom.length - 1].push(n);
  }
  return { moDau, nhom };
}

function chiaBaiTap(than: Nut[]): { moDau: Nut[]; o: O[] } | null {
  const tach = tachTheoDau(than, (n) => laThe(n, 'BaiTap'));
  if (!tach) return null;
  // mục chỉ gồm <BaiTap> (và khoảng trắng): có nội dung khác xen giữa (### …) thì không chia
  if (tach.nhom.some((g) => g.slice(1).some((n) => !trang(n)))) return null;
  const baiTap = tach.nhom.map((g) => g[0]);
  const theoMuc = new Map<MucDo, Nut[]>();
  for (const b of baiTap) {
    const m = thuocTinh(b, 'muc') as MucDo | undefined;
    if (!m || !MUC_DO.includes(m)) return null;
    theoMuc.set(m, [...(theoMuc.get(m) ?? []), b]);
  }
  if (baiTap.length < TOI_THIEU || theoMuc.size < 2) return null;
  const o = MUC_DO.filter((m) => theoMuc.has(m)).map((m) => {
    const ds = theoMuc.get(m)!;
    return {
      khoa: m,
      nhan: [chu(TEN_MUC_DO[m] + ' '), el('span', { className: ['dem-tab'] }, [chu(String(ds.length))])],
      noiDung: ds.flatMap((b) => [chu('\n'), b]).concat(chu('\n')),
    };
  });
  return { moDau: tach.moDau, o };
}

function chiaViDu(than: Nut[]): { moDau: Nut[]; o: O[] } | null {
  const tach = tachTheoDau(than, (n) => laThe(n, 'ViDu'));
  if (!tach || tach.nhom.length < TOI_THIEU) return null;
  return {
    moDau: tach.moDau,
    o: tach.nhom.map((g, i) => {
      const so = thuocTinh(g[0], 'so') ?? String(i + 1);
      return { khoa: so, nhan: [chu(`Ví dụ ${so}`)], noiDung: g };
    }),
  };
}

function chiaMucCon(than: Nut[]): { moDau: Nut[]; o: O[] } | null {
  const tach = tachTheoDau(than, (n) => n.type === 'element' && n.tagName === 'h3');
  if (!tach || tach.nhom.length < TOI_THIEU) return null;
  return {
    moDau: tach.moDau,
    o: tach.nhom.map((g) => ({ khoa: String(g[0].properties?.id ?? ''), nhan: sao(g[0].children ?? []), noiDung: g })),
  };
}

const CACH_CHIA: Record<string, { chia: (than: Nut[]) => { moDau: Nut[]; o: O[] } | null; nhan: string }> = {
  'bai-tap': { chia: chiaBaiTap, nhan: 'Bài tập theo mức độ' },
  'vi-du': { chia: chiaViDu, nhan: 'Các ví dụ' },
  'dinh-nghia': { chia: chiaMucCon, nhan: 'Các phần của mục Định nghĩa' },
};

export function rehypeChiaTab() {
  return (tree: Nut) => {
    const con = tree.children ?? [];
    const ra: Nut[] = [];
    let i = 0;
    while (i < con.length) {
      const n = con[i];
      ra.push(n);
      i++;
      const muc = n.type === 'element' && n.tagName === 'h2' ? String(n.properties?.id ?? '') : '';
      const cach = CACH_CHIA[muc];
      if (!cach) continue;
      let j = i;
      while (j < con.length && !(con[j].type === 'element' && con[j].tagName === 'h2')) j++;
      const than = con.slice(i, j);
      const kq = cach.chia(than);
      if (kq) ra.push(...kq.moDau, ...(kq.moDau.length && !trang(kq.moDau[kq.moDau.length - 1]) ? [chu('\n')] : []), khungTab(muc, cach.nhan, kq.o), chu('\n'));
      else ra.push(...than);
      i = j;
    }
    tree.children = ra;
  };
}

export default rehypeChiaTab;
