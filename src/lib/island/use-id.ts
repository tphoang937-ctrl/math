/**
 * useId không trùng giữa các island Preact trên cùng một trang.
 *
 * Renderer của Astro (@astrojs/preact) cấp cho mỗi island một số thứ tự ổn định giữa SSR và trình
 * duyệt (thuộc tính `data-preact-island-id`) và gắn nó làm "mask" của useId lên vnode gốc
 * (`vnode.__m`). Preact 11 lại đọc mask trên *component* gốc (`vnode.__c.__m`), nên mask của renderer
 * bị bỏ qua và island nào cũng sinh "P0-0", "P0-1"… → nhãn của minh hoạ thứ hai trỏ vào điều khiển
 * của minh hoạ thứ nhất, clipPath/marker trùng id. (Theo dõi ở upstream: preactjs/preact#3781.)
 *
 * Hook `options.__r` (trước mỗi lần render component) chép mask từ vnode gốc sang component gốc,
 * thêm tiền tố chữ để id hợp lệ cho bộ chọn CSS và `url(#…)`: island thứ n sinh "ttn-0", "ttn-1"…
 * Cài ở cả hai đầu renderer (src/lib/island/may-chu.ts, trinh-duyet.ts) nên SSR và hydrate cho
 * cùng một id; thành phần các môn không phải sửa gì.
 */
import { options } from 'preact';

type Mask = [number | string, number];
interface VNodeNoiBo {
  /** mask renderer gắn lên vnode gốc của island */
  __m?: Mask;
  /** component của vnode */
  __c?: { __m?: Mask } | null;
}
interface OptionsNoiBo {
  /** options._render: gọi ngay trước khi render một component (Preact và preact-render-to-string) */
  __r?: (vnode: VNodeNoiBo) => void;
  [DA_CAI]?: true;
}

const DA_CAI = Symbol.for('math.island-use-id');
export const TIEN_TO = 'tt';

/** Mask của component gốc từ mask renderer gắn cho island (số thứ tự, hoặc uid với island client:only). */
export function maskIsland(m: Mask): Mask {
  return [TIEN_TO + String(m[0]).replace(/[^\w-]/g, ''), 0];
}

export function caiDatIdIsland(): void {
  const o = options as unknown as OptionsNoiBo;
  if (o[DA_CAI]) return;
  o[DA_CAI] = true;
  const truoc = o.__r;
  o.__r = (vnode) => {
    const c = vnode.__c;
    if (vnode.__m && c && !c.__m) c.__m = maskIsland(vnode.__m);
    truoc?.(vnode);
  };
}
