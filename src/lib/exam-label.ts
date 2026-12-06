import { TEN_LOAI_KY_THI, type LOAI_KY_THI } from './levels';

export interface ExamInfo {
  loai_ky_thi: (typeof LOAI_KY_THI)[number];
  nam_hoc: string;
  hoc_ky?: 1 | 2 | 3;
  ma_de?: string;
}

/**
 * Nhãn nguồn của câu thi, ví dụ "Cuối kỳ Cấu trúc rời rạc HK2 2024-2025, đề 02, câu 3".
 * Thông tin đề không ghi (học kỳ, mã đề) thì bỏ hẳn phần đó, không in giá trị giả.
 */
export function examLabel(de: ExamInfo, subjectName: string, cau?: { so_cau: number; y?: string }): string {
  const parts = [TEN_LOAI_KY_THI[de.loai_ky_thi], subjectName];
  if (de.hoc_ky !== undefined) parts.push(de.hoc_ky === 3 ? 'HK hè' : `HK${de.hoc_ky}`);
  parts.push(de.nam_hoc);
  let s = parts.join(' ');
  if (de.ma_de !== undefined && de.ma_de !== '') s += `, đề ${de.ma_de}`;
  if (cau) s += `, câu ${cau.so_cau}${cau.y ?? ''}`;
  return s;
}
