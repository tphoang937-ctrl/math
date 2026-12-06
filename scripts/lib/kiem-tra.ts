/**
 * Kiểm tra tự động nội dung theo quy ước của khung (xem AGENTS.md).
 * Hàm thuần: nhận bản đồ đường dẫn → nội dung, trả danh sách vấn đề.
 * Chạy bằng: npm run kiem-tra-noi-dung
 */
import { parse as parseYaml } from 'yaml';
import { MUC_DO, MUC_BAI_HOC } from '../../src/lib/levels.ts';
import { mergeSources } from '../../src/lib/nguon.ts';

export type Files = Record<string, string>;
export interface Problem {
  file: string;
  message: string;
  level: 'loi' | 'canh-bao';
}

type Obj = Record<string, unknown>;

interface Lesson {
  id: string;
  subject: string;
  index: number;
  prereqs: string[];
  file: string;
}

const P_MON = 'src/content/mon/';
const P_BAI = 'src/content/bai/';
const P_DE = 'src/content/de-thi/';
const P_CAU = 'src/content/cau-thi/';
const P_NGUON = 'src/content/nguon/';

/** Lời giải tối thiểu: ít nhất ngần này ký tự chữ và 2 dòng (hoặc dùng <CacBuoc>). */
const MIN_LOI_GIAI = 60;

export function splitFrontmatter(src: string): { fm: Obj; body: string; ok: boolean } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  if (!m) return { fm: {}, body: src, ok: false };
  try {
    return { fm: (parseYaml(m[1]!) as Obj) ?? {}, body: m[2]!, ok: true };
  } catch {
    return { fm: {}, body: m[2]!, ok: false };
  }
}

function stripCode(s: string): string {
  return s.replace(/```[\s\S]*?```/g, (b) => b.replace(/[^\n]/g, ' '));
}

function attrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([A-Za-z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g)) {
    out[m[1]!] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return out;
}

/** Nội dung bên trong <LoiGiai>...</LoiGiai> (hoặc null nếu không có). */
function solutionBody(s: string): string | null {
  const m = /<LoiGiai\b[^>]*>([\s\S]*?)<\/LoiGiai>/.exec(s);
  return m ? m[1]! : null;
}

function solutionTooShort(sol: string): boolean {
  if (/<CacBuoc\b/.test(sol)) return false;
  const text = sol.replace(/<[^>]+>/g, ' ');
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  const chars = text.replace(/\s+/g, '').length;
  return chars < MIN_LOI_GIAI || lines.length < 2;
}

function h2s(body: string): { title: string; pos: number }[] {
  const s = stripCode(body);
  return [...s.matchAll(/^## +(.+?)\s*$/gm)].map((m) => ({ title: m[1]!, pos: m.index! }));
}

/** File chứa chữ hiển thị cho người học: bài học, câu Thực chiến, thành phần minh hoạ của môn. */
const CHU_HIEN_THI = /^src\/(content\/(bai|cau-thi)\/.*\.mdx|components\/tuong-tac\/.*\.(tsx?|astro))$/;

/** Cụm nhắc thông tin nhận diện đề thi (AGENTS.md mục 6). Trả về cụm đầu tiên tìm thấy. */
const THONG_TIN_DE = [
  /(giữa|cuối)\s*k[ỳì]\s*(HK\s*\d\s*)?20\d\d/iu,
  /đề\s+(thi\s+|kiểm tra\s+)?(giữa|cuối)\s*k[ỳì]\s+(HK|học kỳ|\d)/iu,
  /năm học\s*20\d\d/iu,
  /học k[ỳì]\s*([1-3]|I{1,3})(?![\p{L}\d])/iu,
  /mã đề/iu,
  /(?<![\p{L}\d])HK\s?[1-3](?![\p{L}\d])/u,
  /câu\s+\d+\s?[a-zđ]{0,3}\s+(của\s+|trong\s+)?đề(?!\s*(bài|xuất))(?![\p{L}])/iu,
];
export function thongTinDe(text: string): string | null {
  for (const re of THONG_TIN_DE) {
    const m = re.exec(text);
    if (m) return m[0];
  }
  return null;
}

/** Công thức "cao" (phân số, tổng… dạng display) viết trong công thức dòng. */
const CONG_THUC_CAO = /\\(dfrac|displaystyle)(?![a-zA-Z])/;

/**
 * Quy ước trình bày công thức (AGENTS.md mục 3, "Danh sách công thức"): dấu câu không rơi xuống dòng riêng sau
 * công thức khối; một dòng văn không chứa từ hai công thức cao trở lên (tách ra dòng riêng hoặc khung <CongThuc>).
 */
export function trinhBayCongThuc(body: string, dongDau = 0): string[] {
  const out: string[] = [];
  const lines = body.split('\n');
  let inDisplay = false;
  let lastClose = -10;
  lines.forEach((raw, i) => {
    const l = raw.trim();
    if (l === '$$') {
      inDisplay = !inDisplay;
      if (!inDisplay) lastClose = i;
      return;
    }
    if (inDisplay) return;
    if (/^[.,;:]$/.test(l) && (lastClose === i - 1 || (lastClose === i - 2 && lines[i - 1]!.trim() === ''))) {
      out.push(`dòng ${dongDau + i + 1}: dấu câu "${l}" nằm trên dòng riêng sau công thức khối – đưa vào trong $$ … $$`);
    }
    if (l.startsWith('|')) return;
    const cao = [...l.matchAll(/(?<!\$)\$([^$]+)\$(?!\$)/g)].filter((m) => CONG_THUC_CAO.test(m[1]!));
    if (cao.length >= 2) {
      out.push(`dòng ${dongDau + i + 1}: câu văn chứa từ hai công thức cao trở lên (\\dfrac, \\displaystyle) – tách mỗi công thức ra dòng riêng hoặc thành mục trong <CongThuc>`);
    }
  });
  return out;
}

export function checkContent(files: Files): Problem[] {
  const out: Problem[] = [];
  const err = (file: string, message: string) => out.push({ file, message, level: 'loi' });
  const warn = (file: string, message: string) => out.push({ file, message, level: 'canh-bao' });
  const paths = Object.keys(files).sort();

  // ---------- Danh mục tài liệu (gộp mọi file trong src/content/nguon/) ----------
  const docs = new Map<string, Obj>();
  {
    const srcFiles: Record<string, string> = {};
    for (const p of paths.filter((x) => x.startsWith(P_NGUON) && /\.ya?ml$/.test(x))) srcFiles[p.slice(P_NGUON.length)] = files[p]!;
    const { entries, errors } = mergeSources(srcFiles);
    for (const e of errors) {
      const [f, ...rest] = e.split(': ');
      err(P_NGUON + f, rest.join(': '));
    }
    for (const d of entries) {
      const file = P_NGUON + d.file;
      docs.set(d.id, d);
      for (const k of ['ten', 'loai', 'so_huu', 'trang_thai']) {
        if (d[k] === undefined) err(file, `tài liệu "${d.id}": thiếu ${k}`);
      }
      if (d.lien_ket && d.so_huu !== 'chu-du-an') {
        err(file, `tài liệu "${d.id}": không được ghi liên kết Drive cho tài liệu không thuộc chủ dự án (so_huu: ${String(d.so_huu)})`);
      }
    }
  }

  // ---------- Lộ trình ----------
  const lessons = new Map<string, Lesson>();
  const subjects = new Set<string>();
  for (const p of paths.filter((x) => x.startsWith(P_MON) && x.endsWith('.yaml'))) {
    const subject = p.slice(P_MON.length, -'.yaml'.length);
    subjects.add(subject);
    let m: Obj;
    try {
      m = (parseYaml(files[p]!) as Obj) ?? {};
    } catch (e) {
      err(p, `YAML lỗi: ${(e as Error).message}`);
      continue;
    }
    let index = 0;
    let prevChapter = 0;
    for (const c of (m.chuong ?? []) as Obj[]) {
      const cl = Number(c.do_kho ?? 0);
      if (cl < prevChapter) err(p, `chương "${String(c.id)}": độ khó giảm (${prevChapter} → ${cl}); chương phải xếp từ dễ tới khó`);
      prevChapter = Math.max(prevChapter, cl);
      let prevLesson = 0;
      for (const b of (c.bai ?? []) as Obj[]) {
        const id = `${subject}/${String(c.id)}/${String(b.id)}`;
        const bl = Number(b.do_kho ?? 0);
        if (bl < prevLesson) err(p, `bài "${String(b.id)}": độ khó giảm (${prevLesson} → ${bl}); bài trong chương phải xếp từ dễ tới khó`);
        prevLesson = Math.max(prevLesson, bl);
        if (lessons.has(id)) err(p, `bài "${id}" bị trùng`);
        lessons.set(id, { id, subject, index: index++, prereqs: ((b.tien_quyet ?? []) as string[]).map(String), file: p });
      }
    }
  }
  for (const l of lessons.values()) {
    for (const q of l.prereqs) {
      const pl = lessons.get(q);
      if (!pl) err(l.file, `bài "${l.id}": tiên quyết "${q}" không tồn tại`);
      else if (pl.subject === l.subject && pl.index > l.index) {
        err(l.file, `bài "${l.id}": tiên quyết "${q}" đứng sau bài này trong lộ trình`);
      }
    }
  }
  // chu trình
  const state = new Map<string, 1 | 2>();
  const visit = (id: string, stack: string[]): void => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) {
      const cyc = [...stack.slice(stack.indexOf(id)), id].join(' → ');
      err(lessons.get(id)!.file, `chu trình phụ thuộc: ${cyc}`);
      return;
    }
    state.set(id, 1);
    for (const q of lessons.get(id)!.prereqs) if (lessons.has(q)) visit(q, [...stack, id]);
    state.set(id, 2);
  };
  for (const id of lessons.keys()) visit(id, []);

  // ---------- Bài học ----------
  for (const p of paths.filter((x) => x.startsWith(P_BAI) && x.endsWith('.mdx'))) {
    const id = p.slice(P_BAI.length, -'.mdx'.length);
    if (!lessons.has(id)) err(p, `không có trong lộ trình (thêm bài "${id}" vào src/content/mon/${id.split('/')[0]}.yaml)`);
    const { fm, body, ok } = splitFrontmatter(files[p]!);
    if (!ok) {
      err(p, 'thiếu hoặc lỗi frontmatter');
      continue;
    }
    for (const k of ['mo_ta', 'thoi_luong', 'cap_nhat']) if (fm[k] === undefined) err(p, `frontmatter thiếu ${k}`);
    const nguon = (fm.nguon ?? []) as Obj[];
    if (!Array.isArray(nguon) || nguon.length === 0) err(p, 'frontmatter thiếu nguon (ít nhất một tài liệu)');
    for (const n of nguon) {
      if (!docs.has(String(n.tai_lieu))) err(p, `nguồn "${String(n.tai_lieu)}" không có trong danh mục nguồn src/content/nguon/`);
      if (!n.vi_tri) err(p, `nguồn "${String(n.tai_lieu)}": thiếu vi_tri (chương/mục/trang)`);
    }

    const heads = h2s(body);
    const titles = heads.map((h) => h.title);
    if (titles.join('|') !== MUC_BAI_HOC.join('|')) {
      err(p, `các mục cấp 2 phải là, đúng thứ tự: ${MUC_BAI_HOC.join(' → ')} (hiện có: ${titles.join(' → ') || 'không có'})`);
    }
    const sectionAt = (pos: number) => [...heads].reverse().find((h) => h.pos <= pos)?.title;
    const tcIdx = heads.findIndex((h) => h.title === 'Thực chiến');
    if (tcIdx >= 0) {
      const sec = body.slice(heads[tcIdx]!.pos, heads[tcIdx + 1]?.pos ?? body.length);
      if (!/<ThucChien\b/.test(sec)) err(p, 'mục "Thực chiến" phải chứa <ThucChien />');
    }

    const code = stripCode(body);
    const exs = [...code.matchAll(/<BaiTap\b([^>]*)>([\s\S]*?)<\/BaiTap>/g)];
    const seen = new Set<string>();
    let prevLevel = -1;
    exs.forEach((m, i) => {
      const a = attrs(m[1]!);
      const name = a.id ? `bài tập "${a.id}"` : `bài tập thứ ${i + 1}`;
      if (!a.id) err(p, `${name}: thiếu id`);
      else if (seen.has(a.id)) err(p, `id "${a.id}" bị trùng`);
      if (a.id) seen.add(a.id);
      if (!a.muc) err(p, `${name}: thiếu mức độ khó (muc = ${MUC_DO.join(' | ')})`);
      else if (!(MUC_DO as readonly string[]).includes(a.muc)) err(p, `${name}: mức độ "${a.muc}" không hợp lệ`);
      else {
        const lv = MUC_DO.indexOf(a.muc as (typeof MUC_DO)[number]);
        if (lv < prevLevel) err(p, `${name}: dễ hơn bài trước – bài tập phải xếp từ dễ tới khó`);
        prevLevel = Math.max(prevLevel, lv);
      }
      const sol = solutionBody(m[2]!);
      if (sol === null) err(p, `${name}: thiếu <LoiGiai> (lời giải đầy đủ từng bước)`);
      else if (solutionTooShort(sol)) err(p, `${name}: lời giải quá ngắn – cần trình bày từng bước, không chỉ đáp số`);
      if (sectionAt(m.index!) !== 'Bài tập') err(p, `${name}: phải nằm trong mục "Bài tập"`);
    });
    if (exs.length < 3) warn(p, `nên có ít nhất 3 bài tập (hiện có ${exs.length})`);
    const levels = new Set(exs.map((m) => attrs(m[1]!).muc));
    if (exs.length >= 3 && levels.size < 2) warn(p, 'bài tập nên trải trên ít nhất 2 mức độ khó');
    const dongDau = files[p]!.length - body.length === 0 ? 0 : files[p]!.slice(0, files[p]!.length - body.length).split('\n').length - 1;
    for (const m of trinhBayCongThuc(code, dongDau)) warn(p, m);
  }

  // ---------- Bộ luyện (ẩn danh) và câu Thực chiến ----------
  // Id do `npm run them-thuc-chien` cấp, không mã hoá thông tin đề (năm, học kỳ, mã đề…).
  const CU = ['mon', 'loai_ky_thi', 'nam_hoc', 'hoc_ky', 'ma_de', 'tai_lieu', 'de_thi', 'so_cau', 'y', 'trang', 'truong', 'hoc_phan'];
  const warnLegacy = (p: string, d: Obj) => {
    const old = CU.filter((k) => d[k] !== undefined);
    if (old.length) warn(p, `trường thông tin đề không còn dùng (không hiển thị): ${old.join(', ')} – có thể xoá; truy vết nguồn dùng nguon_noi_bo`);
  };
  const checkNguon = (p: string, d: Obj) => {
    if (d.nguon_noi_bo !== undefined && !docs.has(String(d.nguon_noi_bo)))
      err(p, `nguon_noi_bo "${String(d.nguon_noi_bo)}" không có trong danh mục nguồn src/content/nguon/`);
  };
  const CHUYEN_DOI = 'dữ liệu đề thi dạng cũ – chạy npm run chuyen-doi-thuc-chien (xem AGENTS.md mục 6)';
  const sets = new Set<string>();
  for (const p of paths.filter((x) => x.startsWith(P_DE) && x.endsWith('.yaml'))) {
    const [mon, ...rest] = p.slice(P_DE.length, -'.yaml'.length).split('/');
    const name = rest.join('/');
    if (subjects.size && !subjects.has(mon!)) err(p, `môn "${mon}" không tồn tại`);
    if (!/^bo-\d{3,}$/.test(name)) {
      err(p, `id bộ luyện "${name}" phải có dạng bo-NNN do npm run them-thuc-chien cấp (${CHUYEN_DOI})`);
      continue;
    }
    let d: Obj;
    try {
      d = (parseYaml(files[p]!) as Obj) ?? {};
    } catch (e) {
      err(p, `YAML lỗi: ${(e as Error).message}`);
      continue;
    }
    sets.add(`${mon}/${name}`);
    if (d.thoi_gian !== undefined && !(Number.isInteger(d.thoi_gian) && (d.thoi_gian as number) > 0)) err(p, 'thoi_gian phải là số phút nguyên dương');
    if (d.dieu_kien !== undefined) {
      if (!Array.isArray(d.dieu_kien) || !d.dieu_kien.every((x) => typeof x === 'string' && x.trim())) {
        err(p, 'dieu_kien phải là danh sách câu chữ (mỗi dòng một điều kiện làm bài)');
      } else {
        const m = thongTinDe((d.dieu_kien as string[]).join('\n'));
        if (m) err(p, `dieu_kien nhắc thông tin đề thi ("${m}") – chỉ ghi điều kiện làm bài trung tính (tài liệu, bảng giá trị cho sẵn, làm tròn)`);
      }
    }
    checkNguon(p, d);
    warnLegacy(p, d);
  }

  const order = new Map<string, string>();
  for (const p of paths.filter((x) => x.startsWith(P_CAU) && x.endsWith('.mdx'))) {
    const [mon, ...rest] = p.slice(P_CAU.length, -'.mdx'.length).split('/');
    const name = rest.join('/');
    if (rest.length > 1) {
      err(p, CHUYEN_DOI);
      continue;
    }
    if (!/^tc-\d{4,}$/.test(name)) err(p, `id câu "${name}" phải có dạng tc-NNNN do npm run them-thuc-chien cấp`);
    const { fm, body, ok } = splitFrontmatter(files[p]!);
    if (!ok) {
      err(p, 'thiếu hoặc lỗi frontmatter');
      continue;
    }
    const bai = (fm.bai ?? []) as string[];
    if (!Array.isArray(bai) || bai.length === 0) err(p, 'câu Thực chiến không gắn với bài học nào (trường bai)');
    for (const b of Array.isArray(bai) ? bai : []) if (!lessons.has(String(b))) err(p, `bài "${String(b)}" không tồn tại trong lộ trình`);
    if (!fm.muc) err(p, `thiếu mức độ khó (muc = ${MUC_DO.join(' | ')})`);
    else if (!(MUC_DO as readonly string[]).includes(String(fm.muc))) err(p, `mức độ "${String(fm.muc)}" không hợp lệ`);
    if (fm.loai_loi_giai !== undefined && !['tu-soan', 'chinh-thuc'].includes(String(fm.loai_loi_giai))) {
      err(p, 'loai_loi_giai phải là tu-soan (agent/người học soạn, mặc định) hoặc chinh-thuc (đáp án của đơn vị ra đề)');
    }
    const sol = solutionBody(stripCode(body));
    if (sol === null) err(p, 'thiếu <LoiGiai> (lời giải đầy đủ từng bước)');
    else if (solutionTooShort(sol)) err(p, 'lời giải quá ngắn – cần trình bày từng bước, không chỉ đáp số');
    if (fm.bo_de !== undefined) {
      const bo = `${mon}/${String(fm.bo_de)}`;
      if (!sets.has(bo)) err(p, `bộ "${String(fm.bo_de)}" không tồn tại trong ${P_DE}${mon}/`);
      const key = `${bo}#${String(fm.thu_tu ?? '')}`;
      if (fm.thu_tu === undefined) err(p, 'câu thuộc bộ luyện cần thu_tu (thứ tự trong bộ)');
      else if (order.has(key)) err(p, `trùng thứ tự ${String(fm.thu_tu)} trong bộ ${String(fm.bo_de)} với ${order.get(key)}`);
      order.set(key, p);
    }
    checkNguon(p, fm);
    warnLegacy(p, fm);
  }

  // ---------- Quyền riêng tư / bản quyền (mọi file được đưa vào) ----------
  for (const p of paths) {
    const s = files[p]!;
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/.test(s)) err(p, 'có địa chỉ email – không đưa email của bất kỳ ai vào repo');
    if (/(^|[\s"'`(])(\/Users\/|\/home\/[a-z]|[A-Z]:\\Users\\)/m.test(s)) err(p, 'có đường dẫn tuyệt đối trên máy – dùng đường dẫn tương đối hoặc mô tả');
    if (/(drive|docs)\.google\.com/.test(s)) err(p, 'có liên kết Google Drive/Docs – repo công khai, không ghi liên kết Drive ở bất kỳ đâu (kể cả file của chủ dự án)');
    if (/\.(mdx?|ya?ml)$/.test(p)) {
      const i = s.search(/[\x00-\x08\x0b\x0c\x0e-\x1f]/);
      if (i >= 0) {
        const dong = s.slice(0, i).split('\n').length;
        const ten = s[i] === '\f' ? 'form feed' : s[i] === '\t' ? 'tab' : `U+${s.charCodeAt(i).toString(16).padStart(4, '0')}`;
        err(p, `có ký tự điều khiển (${ten}) ở dòng ${dong} – thường do \\frac, \\to… bị hiểu là ký tự thoát khi sao chép; gõ lại dấu \\`);
      }
    }
    if (CHU_HIEN_THI.test(p)) {
      const m = thongTinDe(p.endsWith('.mdx') ? stripCode(s) : s);
      if (m) err(p, `nhắc thông tin đề thi ("${m}") – câu từ đề chỉ mang mác "Thực chiến", không ghi năm học, học kỳ, giữa/cuối kỳ, mã đề hay số câu trong đề (AGENTS.md mục 6)`);
    }
  }
  return out;
}
