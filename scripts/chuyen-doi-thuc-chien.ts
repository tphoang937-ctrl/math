/**
 * Lệnh: npm run chuyen-doi-thuc-chien
 *
 * Chuyển mọi đề/câu thi dạng cũ trong src/content/de-thi và src/content/cau-thi sang bộ luyện ẩn danh
 * (bo-NNN) và câu Thực chiến (tc-NNNN), bỏ thông tin đề, giữ liên kết câu → bài học. Ghi thêm bản đồ
 * id cũ → mới (khoá băm bằng src/lib/bam-id.ts) vào src/lib/doi-id-thuc-chien.json để giữ tiến độ người học. Chạy lại không đổi gì.
 * Logic: scripts/lib/chuyen-doi-thuc-chien.ts (có test).
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { convertLegacy } from './lib/chuyen-doi-thuc-chien.ts';
import { bamBanDo } from '../src/lib/bam-id.ts';
import type { Files } from './lib/kiem-tra.ts';

const root = join(import.meta.dirname, '..');
const files: Files = {};
function walk(p: string) {
  let st;
  try {
    st = statSync(p);
  } catch {
    return;
  }
  if (st.isDirectory()) for (const f of readdirSync(p)) walk(join(p, f));
  else if (/\.(mdx|yaml)$/.test(p)) files[relative(root, p).split(sep).join('/')] = readFileSync(p, 'utf8');
}
walk(join(root, 'src/content/de-thi'));
walk(join(root, 'src/content/cau-thi'));

const { write, remove, idMap } = convertLegacy(files);
for (const p of remove) {
  rmSync(join(root, p));
  try {
    rmdirSync(dirname(join(root, p))); // xoá thư mục đề cũ nếu đã trống
  } catch {
    /* còn file */
  }
}
for (const [p, txt] of Object.entries(write)) {
  mkdirSync(dirname(join(root, p)), { recursive: true });
  writeFileSync(join(root, p), txt);
}
const mapFile = join(root, 'src/lib/doi-id-thuc-chien.json');
const old = JSON.parse(readFileSync(mapFile, 'utf8')) as Record<string, string>;
// khoá băm: JS của trang không chứa id cũ (mã hoá năm học, học kỳ, mã đề…)
const merged = bamBanDo({ ...old, ...idMap });
writeFileSync(mapFile, JSON.stringify(Object.fromEntries(Object.entries(merged).sort()), null, 2) + '\n');
console.log(`Đã chuyển ${remove.length} file cũ thành ${Object.keys(write).length} file mới.`);
