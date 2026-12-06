/**
 * Thẻ ôn tập (trang /on-tap/): đổi id thẻ (khoá tiến độ) thành nhãn dễ đọc và liên kết.
 * - bài tập: "mon/chuong/bai#bt-n" → bài học, cuộn tới bài tập n;
 * - câu Thực chiến: "de-thi:mon/tc-NNNN" → bài học đầu tiên gắn với câu, cuộn tới câu.
 */
export interface OnTapInfo {
  base: string;
  /** id bài → tên bài */
  tenBai: Record<string, string>;
  /** id câu Thực chiến (mon/tc-NNNN) → id bài học chứa nó */
  baiCuaCau: Record<string, string>;
}

/** id HTML của một câu Thực chiến trong trang bài học. */
export const anchorCauThi = (cauId: string) => `tc-${cauId.split('/').join('-')}`;

export function theOnTap(id: string, info: OnTapInfo): { href: string | null; nhan: string } {
  if (id.startsWith('de-thi:')) {
    const cau = id.slice('de-thi:'.length);
    const bai = info.baiCuaCau[cau];
    if (!bai || !info.tenBai[bai]) return { href: null, nhan: 'Câu Thực chiến (không còn trong lộ trình)' };
    return { href: `${info.base}/bai/${bai}/#${anchorCauThi(cau)}`, nhan: `${info.tenBai[bai]} – Thực chiến` };
  }
  const [bai = '', ex = ''] = id.split('#');
  const so = /^bt-(\d+)$/.exec(ex)?.[1];
  const tenBt = so ? `Bài tập ${so}` : ex;
  const ten = info.tenBai[bai];
  if (!ten) return { href: null, nhan: `${bai} – ${tenBt}` };
  return { href: `${info.base}/bai/${bai}/#${ex}`, nhan: `${ten} – ${tenBt}` };
}
