/**
 * Lệnh: npm run kiem-tra-id-trung [thư mục build, mặc định dist]
 * Quét mọi trang HTML của bản build, báo id xuất hiện nhiều lần trên cùng một trang
 * (nhãn trỏ nhầm điều khiển, clipPath/marker/gradient của minh hoạ này dùng nhầm của minh hoạ khác).
 * Thoát với mã 1 nếu có id trùng. Chạy sau `npm run build` (đã nằm trong `npm run verify`).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { timIdTrung } from '../src/lib/id-trung.ts';

const root = join(import.meta.dirname, '..');
const dir = join(root, process.argv[2] ?? 'dist');
if (!existsSync(dir)) {
  console.error(`✗ Không thấy thư mục build ${relative(root, dir)}: chạy npm run build trước.`);
  process.exit(1);
}

function* walk(p: string): Generator<string> {
  for (const f of readdirSync(p)) {
    const q = join(p, f);
    if (statSync(q).isDirectory()) yield* walk(q);
    else if (q.endsWith('.html')) yield q;
  }
}

let soTrang = 0;
let soTrangLoi = 0;
let soIdTrung = 0;
for (const file of walk(dir)) {
  soTrang++;
  const trung = timIdTrung(readFileSync(file, 'utf8'));
  const ids = Object.keys(trung);
  if (!ids.length) continue;
  soTrangLoi++;
  soIdTrung += ids.length;
  const ds = ids.map((id) => `${id} ×${trung[id]}`);
  console.error(`✗ ${relative(dir, file).split(sep).join('/')}: ${ids.length} id trùng: ${ds.slice(0, 12).join(', ')}${ds.length > 12 ? ', …' : ''}`);
}
console.log(`\nĐã quét ${soTrang} trang: ${soIdTrung} id trùng trên ${soTrangLoi} trang.`);
process.exit(soIdTrung ? 1 : 0);
