/**
 * Id duy nhất trên TOÀN TRANG cho thành phần tương tác: cặp nhãn/ô nhập (`for`), aria-labelledby,
 * aria-describedby, marker/clipPath/mask/gradient SVG (`url(#…)`).
 *
 * Dựa trên useId của Preact: ổn định giữa SSR và hydrate, khác nhau giữa các lần gọi trong một cây.
 * Giữa các island (mỗi minh hoạ trong bài là một island), renderer Preact của trang
 * (src/lib/island/, đăng ký trong astro.config.mjs) gắn số thứ tự island vào mọi id, nên hai bản
 * của cùng một thành phần trên một trang không trùng id.
 *
 * Đây là chỗ duy nhất được gọi useId trực tiếp; mọi thành phần dùng useIdTT (test id-cung.test.ts).
 */
import { useId } from 'preact/hooks';

/** `ten`: tiền tố gợi nhớ (ví dụ 'mui', 'clip'); được làm sạch để id hợp lệ cho bộ chọn CSS và url(#…). */
export function useIdTT(ten = 'tt'): string {
  const id = useId();
  const sach = ten
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^\w-]+/g, '-');
  return `${/^[A-Za-z]/.test(sach) ? sach : `tt-${sach}`}-${id}`.replace(/[^\w-]/g, '');
}
