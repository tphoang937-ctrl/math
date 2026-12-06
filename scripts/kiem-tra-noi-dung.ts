/**
 * Lệnh: npm run kiem-tra-noi-dung
 * Đọc toàn bộ nội dung + tài liệu của repo, chạy checkContent, in vấn đề.
 * Thoát với mã 1 nếu có lỗi (cảnh báo không làm hỏng build).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { checkContent, type Files } from './lib/kiem-tra.ts';

const root = join(import.meta.dirname, '..');
const TEXT = /\.(mdx?|ya?ml|ts|tsx|astro|mjs|json|css)$/;
const ROOTS = ['src', 'docs', 'templates', 'scripts', '.github', 'AGENTS.md', 'README.md'];

function walk(p: string, out: Files) {
  let st;
  try {
    st = statSync(p);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    for (const f of readdirSync(p)) walk(join(p, f), out);
  } else if (TEXT.test(p)) {
    out[relative(root, p).split(sep).join('/')] = readFileSync(p, 'utf8');
  }
}

const files: Files = {};
for (const r of ROOTS) walk(join(root, r), files);
const problems = checkContent(files);
const errors = problems.filter((p) => p.level === 'loi');
const warns = problems.filter((p) => p.level === 'canh-bao');
for (const p of warns) console.warn(`⚠ ${p.file}: ${p.message}`);
for (const p of errors) console.error(`✗ ${p.file}: ${p.message}`);
console.log(`\nĐã kiểm tra ${Object.keys(files).length} file: ${errors.length} lỗi, ${warns.length} cảnh báo.`);
process.exit(errors.length ? 1 : 0);
