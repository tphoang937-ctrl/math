/**
 * Câu Thực chiến và bộ luyện: id do `npm run them-thuc-chien` cấp (tc-0001, bo-001),
 * không mã hoá thông tin đề. Bộ luyện hiển thị ẩn danh theo số thứ tự.
 */

/** Số trong id (phần cuối "tc-0012" → 12); không có số thì Infinity (xếp cuối). */
export function soCuaId(id: string): number {
  const m = /-(\d+)$/.exec(id);
  return m ? Number(m[1]) : Infinity;
}

/** "bo-003" hoặc "giai-tich-1/bo-003" → "Bộ luyện 3". */
export function tenBoLuyen(id: string): string {
  const n = soCuaId(id);
  return Number.isFinite(n) ? `Bộ luyện ${n}` : 'Bộ luyện';
}
