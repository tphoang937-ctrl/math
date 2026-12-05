/**
 * Gộp danh mục tài liệu nguồn từ mọi file trong src/content/nguon/:
 *  - <mon>.yaml   : tài liệu của một môn; id phải bắt đầu bằng "<mon>-"; mon suy ra từ tên file
 *  - tai-lieu.yaml: mục dùng chung; phải ghi rõ mon
 * Hàm thuần (nhận tên file → nội dung) để dùng chung cho Astro loader và script kiểm tra.
 */
import { parse as parseYaml } from 'yaml';

export const SHARED_FILE = 'tai-lieu.yaml';

export interface SourceEntry {
  id: string;
  mon: string;
  /** tên file danh mục chứa mục này (để báo lỗi) */
  file: string;
  [k: string]: unknown;
}

export function mergeSources(files: Record<string, string>): { entries: SourceEntry[]; errors: string[] } {
  const entries: SourceEntry[] = [];
  const errors: string[] = [];
  const where = new Map<string, string>();
  const names = Object.keys(files).sort((a, b) => (a === SHARED_FILE ? 1 : b === SHARED_FILE ? -1 : a.localeCompare(b)));
  for (const file of names) {
    let data: unknown;
    try {
      data = parseYaml(files[file]!);
    } catch (e) {
      errors.push(`${file}: YAML lỗi: ${(e as Error).message.split('\n')[0]}`);
      continue;
    }
    if (data === null || data === undefined) continue;
    if (!Array.isArray(data)) {
      errors.push(`${file}: phải là một danh sách các mục (- id: ...)`);
      continue;
    }
    const subject = file === SHARED_FILE ? null : file.replace(/\.ya?ml$/, '');
    for (const raw of data as Record<string, unknown>[]) {
      const id = String(raw?.id ?? '');
      if (!id) {
        errors.push(`${file}: có mục thiếu id`);
        continue;
      }
      let mon = raw.mon === undefined ? undefined : String(raw.mon);
      if (subject) {
        if (!id.startsWith(`${subject}-`)) errors.push(`${file}: id "${id}" phải bắt đầu bằng "${subject}-"`);
        if (mon !== undefined && mon !== subject) errors.push(`${file}: mục "${id}" có mon "${mon}" khác tên file`);
        mon = subject;
      } else if (!mon) {
        errors.push(`${file}: mục "${id}" thiếu mon`);
      }
      if (where.has(id)) errors.push(`${file}: id "${id}" bị trùng (đã có trong ${where.get(id)})`);
      where.set(id, file);
      entries.push({ ...raw, id, mon: mon ?? '', file });
    }
  }
  return { entries, errors };
}
