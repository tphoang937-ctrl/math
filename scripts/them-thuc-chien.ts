/**
 * Lệnh: npm run them-thuc-chien -- <mon> [--so N] [--bo moi|bo-NNN] [--thoi-gian PHUT] [--bai mon/chuong/bai,...]
 *
 * Cấp id tuần tự, không trùng cho câu Thực chiến mới (tc-NNNN) và bộ luyện mới (bo-NNN), rồi tạo file mẫu:
 *   npm run them-thuc-chien -- giai-tich-1 --bai giai-tich-1/gioi-han/gioi-han-ham-so   # một câu lẻ
 *   npm run them-thuc-chien -- giai-tich-1 --bo moi --so 5 --thoi-gian 90              # bộ mới + 5 câu
 *   npm run them-thuc-chien -- giai-tich-1 --bo bo-002 --so 2                          # thêm 2 câu vào bộ có sẵn
 * Không ghi đè file có sẵn. In ra đường dẫn các file vừa tạo để điền đề và lời giải.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { planThem, P_BO, P_CAU } from './lib/them-thuc-chien.ts';
import type { Files } from './lib/kiem-tra.ts';

const root = join(import.meta.dirname, '..');
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { so: { type: 'string' }, bo: { type: 'string' }, 'thoi-gian': { type: 'string' }, bai: { type: 'string' } },
});
const mon = positionals[0];
if (!mon) {
  console.error('Thiếu id môn. Ví dụ: npm run them-thuc-chien -- giai-tich-1 --bo moi --so 5');
  process.exit(1);
}

const files: Files = {};
for (const pre of [P_CAU, P_BO]) {
  const dir = join(root, pre, mon);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (/\.(mdx|yaml)$/.test(f)) files[`${pre}${mon}/${f}`] = readFileSync(join(dir, f), 'utf8');
  }
}

try {
  const out = planThem(files, {
    mon,
    so: values.so ? Number(values.so) : undefined,
    bo: values.bo,
    thoi_gian: values['thoi-gian'] ? Number(values['thoi-gian']) : undefined,
    bai: values.bai?.split(',').map((s) => s.trim()).filter(Boolean),
  });
  for (const [p, txt] of Object.entries(out)) {
    const abs = join(root, p);
    if (existsSync(abs)) throw new Error(`${p} đã tồn tại`);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, txt);
    console.log(p);
  }
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
