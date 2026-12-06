/**
 * Băm id câu Thực chiến cũ (dạng cũ mã hoá năm học, học kỳ, mã đề…) thành chuỗi không đọc được.
 * Bản đồ id cũ → mới (src/lib/doi-id-thuc-chien.json) dùng khoá băm này nên JS của trang không chứa id cũ,
 * mà vẫn đổi được khoá tiến độ đã lưu trong trình duyệt (băm khoá đã lưu rồi tra bản đồ).
 * Thuật toán cyrb53 (53 bit, đồng bộ, không cần Web Crypto); vài trăm khoá thì không lo trùng.
 */
export function bamId(s: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `h:${(4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)}`;
}

/** Đổi khoá của bản đồ id sang dạng băm (khoá đã băm giữ nguyên, nên chạy lại không đổi gì). */
export function bamBanDo(map: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(map)) out[k.startsWith('h:') ? k : bamId(k)] = v;
  return out;
}
