/**
 * Điều hướng giữa các môn: thanh chuyển môn trên đầu trang (src/layouts/Base.astro), liên kết môn
 * trước/sau ở trang môn, và trang Lộ trình nhóm theo môn → chương. Hàm thuần, có test.
 */

/** Nhóm môn (trường `nhom` trong src/content/mon/<mon>.yaml), theo thứ tự hiển thị. */
export const NHOM_MON: Record<string, string> = {
  'nen-tang': 'Nền tảng',
  'giai-tich': 'Giải tích',
  'dai-so-roi-rac': 'Đại số và toán rời rạc',
  'xac-suat-thong-ke': 'Xác suất – thống kê',
  'ung-dung': 'Ứng dụng: tính toán và khoa học dữ liệu',
};

export function nhomMon<T extends { id: string; nhom: string }>(subjects: T[]): { nhom: string; ten: string; mon: T[] }[] {
  const out: { nhom: string; ten: string; mon: T[] }[] = [];
  for (const [nhom, ten] of Object.entries(NHOM_MON)) {
    const mon = subjects.filter((s) => s.nhom === nhom);
    if (mon.length) out.push({ nhom, ten, mon });
  }
  const khac = subjects.filter((s) => !(s.nhom in NHOM_MON));
  if (khac.length) out.push({ nhom: 'khac', ten: 'Khác', mon: khac });
  return out;
}

/** Môn của trang hiện tại (trang bài, trang môn, trang luyện đề của môn), hoặc null. */
export function monHienTai(pathname: string, base: string, ids: string[]): string | null {
  const rest = pathname.slice(base.replace(/\/$/, '').length).replace(/^\//, '');
  const m = /^(bai|mon|de-thi)\/([a-z0-9-]+)\//.exec(rest);
  return m && ids.includes(m[2]!) ? m[2]! : null;
}

/** Môn cần học trước / môn học tiếp theo của môn `id` (theo thứ tự môn trong `order`). */
export function monLienQuan(id: string, edges: [string, string][], order: string[]): { truoc: string[]; sau: string[] } {
  const by = (xs: Set<string>) => order.filter((o) => xs.has(o));
  return {
    truoc: by(new Set(edges.filter(([, b]) => b === id).map(([a]) => a))),
    sau: by(new Set(edges.filter(([a]) => a === id).map(([, b]) => b))),
  };
}

/** Bài của một môn nhóm theo chương (giữ thứ tự lộ trình), kèm số bài có nội dung. */
export function baiTheoChuong<T extends { chapter: string; chapterName: string; written: boolean }>(
  lessons: T[],
): { chuong: string; ten: string; bai: T[]; coNoiDung: number }[] {
  const out: { chuong: string; ten: string; bai: T[]; coNoiDung: number }[] = [];
  for (const l of lessons) {
    let g = out.at(-1);
    if (!g || g.chuong !== l.chapter) out.push((g = { chuong: l.chapter, ten: l.chapterName, bai: [], coNoiDung: 0 }));
    g.bai.push(l);
    if (l.written) g.coNoiDung++;
  }
  return out;
}
