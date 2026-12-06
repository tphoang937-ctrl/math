/**
 * Chuyển dữ liệu đề thi dạng cũ sang dạng mới (quyết định của chủ dự án, 2026-12-06):
 * - đề `de-thi/<mon>/<id-mã-hoá-thông-tin-đề>.yaml` → bộ luyện ẩn danh `de-thi/<mon>/bo-NNN.yaml`
 *   (chỉ giữ thoi_gian, giu_cho, và truy vết nội bộ nguon_noi_bo = tai_lieu cũ);
 * - câu `cau-thi/<mon>/<đề>/cau-NN.mdx` → `cau-thi/<mon>/tc-NNNN.mdx` (bỏ de_thi, so_cau, y, trang;
 *   giữ bai, muc, loai_loi_giai, diem, giu_cho; thêm bo_de, thu_tu theo số câu cũ).
 * Thân bài (đề, lời giải) giữ nguyên. Trả bản đồ id cũ → mới để giữ tiến độ người học.
 * Chạy lại trên dữ liệu đã chuyển thì không đổi gì.
 */
import { parse as parseYaml } from 'yaml';
import { splitFrontmatter, type Files } from './kiem-tra.ts';
import { ID_BO, ID_CAU, P_BO, P_CAU, namesIn, nextIds } from './them-thuc-chien.ts';

type Obj = Record<string, unknown>;

export interface ConvertResult {
  write: Files;
  remove: string[];
  /** "de-thi:<id câu cũ>" → "de-thi:<id câu mới>" (khoá tiến độ trong localStorage) */
  idMap: Record<string, string>;
}

const scalar = (v: unknown) => {
  const s = String(v);
  return /^[\w.\-/]+$/.test(s) ? s : JSON.stringify(s);
};

/** ghi_chu cho biết thời gian là ghi tạm (đề gốc không ghi) → không giữ (không suy đoán). */
export function thoiGianGhiTam(ghiChu: unknown): boolean {
  const g = String(ghiChu ?? '');
  return (
    /tạm[^.;]*\d+\s*phút/i.test(g) ||
    /\d+\s*phút[^.;]*(ước lượng|tạm)/i.test(g) ||
    /(không ghi|thiếu)[^.;]*thời gian/i.test(g)
  );
}

function setYaml(d: Obj): string {
  let s = '';
  if (d.thoi_gian !== undefined && !thoiGianGhiTam(d.ghi_chu)) s += `thoi_gian: ${scalar(d.thoi_gian)}\n`;
  if (d.giu_cho === true) s += 'giu_cho: true\n';
  if (d.tai_lieu !== undefined) s += `nguon_noi_bo: ${scalar(d.tai_lieu)}\n`;
  return s || 'giu_cho: false\n';
}

function questionFm(fm: Obj, bo: string | undefined, thuTu: number | undefined, nguon: unknown): string {
  const bai = Array.isArray(fm.bai) ? fm.bai.map(String) : [];
  let s = `bai: [${bai.join(', ')}]\n`;
  if (fm.muc !== undefined) s += `muc: ${scalar(fm.muc)}\n`;
  if (fm.loai_loi_giai !== undefined) s += `loai_loi_giai: ${scalar(fm.loai_loi_giai)}\n`;
  if (fm.diem !== undefined) s += `diem: ${scalar(fm.diem)}\n`;
  if (bo) s += `bo_de: ${bo}\nthu_tu: ${thuTu}\n`;
  if (fm.giu_cho === true) s += 'giu_cho: true\n';
  if (nguon !== undefined) s += `nguon_noi_bo: ${scalar(nguon)}\n`;
  return s;
}

function bodyOf(src: string): string {
  const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  return m ? m[1]! : src;
}

export function convertLegacy(files: Files): ConvertResult {
  const write: Files = {};
  const remove: string[] = [];
  const idMap: Record<string, string> = {};
  const subjects = new Set<string>();
  for (const p of Object.keys(files)) {
    for (const pre of [P_BO, P_CAU]) if (p.startsWith(pre)) subjects.add(p.slice(pre.length).split('/')[0]!);
  }

  for (const mon of [...subjects].sort()) {
    const dirBo = `${P_BO}${mon}/`;
    const dirCau = `${P_CAU}${mon}/`;
    // đề cũ: file yaml có tên không theo dạng bo-NNN
    const oldExams = namesIn(files, dirBo, '.yaml')
      .filter((n) => !ID_BO.test(n))
      .sort();
    const newBo = nextIds(namesIn(files, dirBo, '.yaml'), 'bo', oldExams.length);
    const exams = new Map<string, { bo: string; data: Obj }>();
    oldExams.forEach((n, i) => {
      const p = `${dirBo}${n}.yaml`;
      const data = ((parseYaml(files[p]!) as Obj | null) ?? {}) as Obj;
      exams.set(`${mon}/${n}`, { bo: newBo[i]!, data });
      write[`${dirBo}${newBo[i]}.yaml`] = setYaml(data);
      remove.push(p);
    });

    // câu cũ: nằm trong thư mục con (theo đề) hoặc tên không theo dạng tc-NNNN
    const oldQs = Object.keys(files)
      .filter((p) => p.startsWith(dirCau) && p.endsWith('.mdx'))
      .filter((p) => {
        const rest = p.slice(dirCau.length, -'.mdx'.length);
        return rest.includes('/') || !ID_CAU.test(rest);
      })
      .map((p) => {
        const { fm } = splitFrontmatter(files[p]!);
        const de = fm.de_thi !== undefined ? String(fm.de_thi) : '';
        return { p, fm, de, so: Number(fm.so_cau ?? 0), y: String(fm.y ?? '') };
      })
      .sort(
        (a, b) =>
          a.de.localeCompare(b.de) || a.so - b.so || a.y.localeCompare(b.y) || a.p.localeCompare(b.p),
      );
    const newTc = nextIds(namesIn(files, dirCau, '.mdx'), 'tc', oldQs.length);
    const pos = new Map<string, number>();
    oldQs.forEach((q, i) => {
      const ex = exams.get(q.de);
      let thuTu: number | undefined;
      if (ex) {
        thuTu = (pos.get(ex.bo) ?? 0) + 1;
        pos.set(ex.bo, thuTu);
      }
      const id = newTc[i]!;
      write[`${dirCau}${id}.mdx`] = `---\n${questionFm(q.fm, ex?.bo, thuTu, ex?.data.tai_lieu)}---\n${bodyOf(files[q.p]!)}`;
      remove.push(q.p);
      idMap[`de-thi:${q.p.slice(P_CAU.length, -'.mdx'.length)}`] = `de-thi:${mon}/${id}`;
    });
  }
  return { write, remove, idMap };
}
