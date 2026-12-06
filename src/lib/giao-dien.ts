/**
 * Giao diện sáng/tối. Một cơ chế duy nhất:
 *  - CSS: mọi token màu khai báo một lần bằng light-dark(); trình duyệt chọn theo `color-scheme`.
 *    :root có `color-scheme: light dark` (theo prefers-color-scheme của hệ thống);
 *    html[data-theme="light"|"dark"] ghi đè khi người học tự chọn (src/styles/global.css).
 *  - JS: chỉ đặt hoặc bỏ thuộc tính data-theme trên <html>. Lựa chọn lưu ở localStorage (KHOA_GIAO_DIEN);
 *    "theo hệ thống" thì xoá khoá. Không có JavaScript: trang theo hệ thống.
 */
export const KHOA_GIAO_DIEN = 'math-giao-dien';
export const LUA_CHON = ['he-thong', 'sang', 'toi'] as const;
export type LuaChonGiaoDien = (typeof LUA_CHON)[number];

export function docLuaChon(s: Pick<Storage, 'getItem'> | undefined): LuaChonGiaoDien {
  try {
    const v = s?.getItem(KHOA_GIAO_DIEN);
    return v === 'sang' || v === 'toi' ? v : 'he-thong';
  } catch {
    return 'he-thong';
  }
}

export function luuLuaChon(s: Pick<Storage, 'setItem' | 'removeItem'> | undefined, v: LuaChonGiaoDien) {
  try {
    if (v === 'he-thong') s?.removeItem(KHOA_GIAO_DIEN);
    else s?.setItem(KHOA_GIAO_DIEN, v);
  } catch {
    /* bộ nhớ bị chặn: chỉ áp dụng trong phiên này */
  }
}

export function apDungGiaoDien(html: HTMLElement, v: LuaChonGiaoDien) {
  if (v === 'he-thong') html.removeAttribute('data-theme');
  else html.dataset.theme = v === 'toi' ? 'dark' : 'light';
}

/**
 * Script chạy sớm trong <head> (chèn nguyên văn bằng toString(), trước CSS) để không nháy sai màu.
 * Phải tự đủ: không tham chiếu biến hay hàm nào ngoài thân hàm.
 */
export function apDungGiaoDienSom(w: Window, d: Document) {
  try {
    const v = w.localStorage.getItem('math-giao-dien');
    if (v === 'toi' || v === 'sang') d.documentElement.setAttribute('data-theme', v === 'toi' ? 'dark' : 'light');
    else d.documentElement.removeAttribute('data-theme');
  } catch {
    /* localStorage bị chặn: theo hệ thống */
  }
}
