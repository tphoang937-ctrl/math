/**
 * Dò id cứng trong mã thành phần tương tác (test tests/unit/id-cung.test.ts quét src/components/tuong-tac).
 * Id của phần tử (ô nhập, nhãn, marker/clipPath/mask/gradient SVG…) phải lấy từ `useIdTT` của lõi
 * để duy nhất trên toàn trang, kể cả khi trang có nhiều island và nhiều bản của cùng thành phần.
 * Quy tắc (theo từng dòng, là phép dò thô, không phân tích cú pháp):
 * - không `import { useId } from 'preact/hooks'` (gọi qua useIdTT);
 * - `id`, `for`, `aria-labelledby|describedby|controls|owns|activedescendant`, `list` không nhận chuỗi
 *   cứng, và nếu là chuỗi mẫu thì phải bắt đầu bằng `${…}` (id từ hook) chứ không phải chữ cố định;
 * - `url(#…)` phải bắt đầu bằng `${…}`.
 */
export interface IdCung {
  dong: number;
  ly_do: string;
  doan: string;
}

const THUOC_TINH = String.raw`(?<![\w-])(?:id|for|htmlFor|list|aria-(?:labelledby|describedby|controls|owns|activedescendant))`;
const QUY_TAC: [RegExp, string][] = [
  [/\bimport\s*(?:type\s*)?\{[^}]*\buseId\b[^}]*\}\s*from\s*['"]preact\/(?:hooks|compat)['"]/g, 'useId gọi trực tiếp'],
  [new RegExp(`${THUOC_TINH}=["']`, 'g'), 'id cứng'],
  [new RegExp(`${THUOC_TINH}=\\{\\s*['"]`, 'g'), 'id cứng'],
  [new RegExp(`${THUOC_TINH}=\\{\\s*\`(?!\\$\\{)`, 'g'), 'id dựng từ chữ cố định'],
  [/url\(#(?!\$\{)/g, 'url(#…) cứng'],
];

export function timIdCung(src: string): IdCung[] {
  const ra: IdCung[] = [];
  const dauDong = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') dauDong.push(i + 1);
  const dongCua = (pos: number) => {
    let lo = 0;
    while (lo + 1 < dauDong.length && dauDong[lo + 1]! <= pos) lo++;
    return lo + 1;
  };
  for (const [re, ly_do] of QUY_TAC) {
    for (const m of src.matchAll(re)) {
      const dong = dongCua(m.index);
      ra.push({ dong, ly_do, doan: src.slice(dauDong[dong - 1], src.indexOf('\n', m.index) >>> 0 || undefined).trim().slice(0, 120) });
    }
  }
  return ra.sort((a, b) => a.dong - b.dong);
}
