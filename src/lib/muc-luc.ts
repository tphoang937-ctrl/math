/**
 * Thanh mục lục bài học: phần logic thuần (không phụ thuộc Astro, DOM hay KaTeX), dùng chung cho
 * plugin rehype (src/lib/rehype-muc-luc.ts, lúc build) và script của thanh (trình duyệt).
 */

/** Một đoạn nhãn: chữ thường hoặc công thức TeX (vẽ bằng KaTeX khi hiển thị). */
export interface DoanNhan {
  loai: 'chu' | 'tex';
  gia_tri: string;
}

/** Một mục trong thanh mục lục (một đầu mục cấp 2 hoặc 3 ở thân bài). */
export interface MucLuc {
  cap: 2 | 3;
  /** id neo trên thẻ đầu mục */
  id: string;
  nhan: DoanNhan[];
  /** số <ViDu> trong mục (chỉ đếm ở mục Ví dụ, cấp 2) */
  viDu: number;
  /** id các <BaiTap> trong mục cấp 2 (kể cả nằm dưới mục cấp 3 con) */
  baiTap: string[];
  /** mục cấp 2 chứa <ThucChien /> */
  thucChien: boolean;
}

/** Id cố định của mục "Nguồn tham khảo" do trang bài học tự sinh (không nằm trong MDX). */
export const ID_NGUON = 'nguon-tham-khao';

/** Id neo ASCII từ chữ của đầu mục: bỏ dấu tiếng Việt (đ → d), chữ thường, mọi thứ khác thành gạch nối. */
export function slugMucLuc(text: string): string {
  const s = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'muc';
}

/** Ghép nhãn thành chuỗi (công thức giữ mã TeX), dùng để đặt id và làm nhãn dự phòng. */
export function chuNhan(nhan: DoanNhan[]): string {
  return nhan.map((d) => d.gia_tri).join('');
}

/** Cấp id không trùng: `goc`, `goc-2`, `goc-3`… bỏ qua những id đã dùng. Ghi id được cấp vào `daDung`. */
export function capId(goc: string, daDung: Set<string>): string {
  let id = goc;
  for (let i = 2; daDung.has(id); i++) id = `${goc}-${i}`;
  daDung.add(id);
  return id;
}

/**
 * Scrollspy: mục đang đọc là mục cuối cùng có mép trên đã cuộn lên quá `nguong` (px tính từ đỉnh khung nhìn).
 * Chưa tới mục nào thì null. Khi đã cuộn chạm đáy trang thì là mục cuối (mục cuối ngắn không chạm được ngưỡng).
 */
export function mucDangDoc(viTri: { id: string; top: number }[], nguong: number, chamDay = false): string | null {
  if (viTri.length === 0) return null;
  if (chamDay) return viTri[viTri.length - 1].id;
  let cur: string | null = null;
  for (const v of viTri) {
    if (v.top <= nguong) cur = v.id;
    else break;
  }
  return cur;
}

/** Số bài (theo khoá tiến độ) đã từng làm được. */
export function demXong(ids: string[], exercises: Record<string, { solved: boolean } | undefined>): number {
  return ids.filter((id) => exercises[id]?.solved).length;
}
