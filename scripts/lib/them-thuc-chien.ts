/**
 * Cấp id tuần tự, không trùng cho câu Thực chiến (tc-NNNN) và bộ luyện (bo-NNN) của một môn,
 * và sinh file mẫu. Hàm thuần: nhận bản đồ đường dẫn → nội dung, trả các file cần tạo.
 * CLI: scripts/them-thuc-chien.ts (npm run them-thuc-chien).
 */
import { splitFrontmatter, type Files } from './kiem-tra.ts';

export const P_CAU = 'src/content/cau-thi/';
export const P_BO = 'src/content/de-thi/';
const WIDTH = { tc: 4, bo: 3 } as const;
export const ID_CAU = /^tc-\d{4,}$/;
export const ID_BO = /^bo-\d{3,}$/;

export function nextIds(existing: string[], kind: 'tc' | 'bo', count = 1): string[] {
  const re = new RegExp(`^${kind}-(\\d+)$`);
  let max = 0;
  for (const e of existing) {
    const m = re.exec(e);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return Array.from({ length: count }, (_, i) => `${kind}-${String(max + 1 + i).padStart(WIDTH[kind], '0')}`);
}

/** Tên (không đuôi) các file trực tiếp trong thư mục `dir` có đuôi `ext`. */
export function namesIn(files: Files, dir: string, ext: string): string[] {
  return Object.keys(files)
    .filter((p) => p.startsWith(dir) && p.endsWith(ext) && !p.slice(dir.length).includes('/'))
    .map((p) => p.slice(dir.length, -ext.length));
}

export interface ThemOptions {
  mon: string;
  /** số câu cần tạo (mặc định 1) */
  so?: number;
  /** "moi" = tạo bộ luyện mới; "bo-NNN" = thêm vào bộ có sẵn; bỏ trống = câu lẻ */
  bo?: string;
  /** thời gian của bộ mới (phút), chỉ ghi khi đề gốc có */
  thoi_gian?: number;
  /** id bài học liên quan (mon/chuong/bai) */
  bai?: string[];
}

export function questionTemplate(o: { bai?: string[]; bo_de?: string; thu_tu?: number }): string {
  const lines = [
    '---',
    `bai: [${(o.bai?.length ? o.bai : ['mon/chuong/bai']).join(', ')}]`,
    'muc: van-dung # nhan-biet | thong-hieu | van-dung | van-dung-cao',
  ];
  if (o.bo_de) lines.push(`bo_de: ${o.bo_de}`, `thu_tu: ${o.thu_tu ?? 1}`);
  lines.push(
    '# nguon_noi_bo: <id tài liệu trong src/content/nguon/>   # tuỳ chọn, chỉ để truy vết, không hiển thị',
    '---',
    '',
    'Đề bài gõ lại nguyên văn (LaTeX cho công thức).',
    '',
    '<LoiGiai>',
    '',
    '**Bước 1.** ...',
    '',
    '**Bước 2.** ... Kết luận.',
    '',
    '</LoiGiai>',
    '',
  );
  return lines.join('\n');
}

export function setTemplate(o: { thoi_gian?: number }): string {
  return (
    (o.thoi_gian ? `thoi_gian: ${o.thoi_gian}\n` : '# thoi_gian: 90   # phút, chỉ ghi khi đề gốc có\n') +
    '# nguon_noi_bo: <id tài liệu trong src/content/nguon/>   # tuỳ chọn, chỉ để truy vết, không hiển thị\n' +
    'giu_cho: false\n'
  );
}

export function planThem(files: Files, o: ThemOptions): Files {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.mon)) throw new Error(`id môn "${o.mon}" không hợp lệ`);
  const dirCau = `${P_CAU}${o.mon}/`;
  const dirBo = `${P_BO}${o.mon}/`;
  const out: Files = {};
  const so = o.so ?? 1;
  let bo: string | undefined;
  let start = 1;
  if (o.bo === 'moi') {
    bo = nextIds(namesIn(files, dirBo, '.yaml'), 'bo')[0]!;
    out[`${dirBo}${bo}.yaml`] = setTemplate(o);
  } else if (o.bo) {
    bo = o.bo;
    if (files[`${dirBo}${bo}.yaml`] === undefined) throw new Error(`bộ luyện "${bo}" không tồn tại trong ${dirBo}`);
    for (const n of namesIn(files, dirCau, '.mdx')) {
      const { fm } = splitFrontmatter(files[`${dirCau}${n}.mdx`]!);
      if (fm.bo_de === bo && typeof fm.thu_tu === 'number') start = Math.max(start, fm.thu_tu + 1);
    }
  }
  nextIds(namesIn(files, dirCau, '.mdx'), 'tc', so).forEach((id, i) => {
    out[`${dirCau}${id}.mdx`] = questionTemplate({ bai: o.bai, bo_de: bo, thu_tu: start + i });
  });
  return out;
}
