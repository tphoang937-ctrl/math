/** Đếm và liệt kê các cách lấy k phần tử từ tập {1, …, n} theo bốn kiểu lấy mẫu. */
import { choose } from './phan-phoi';

export interface CachLay {
  /** có phân biệt thứ tự lấy ra không */
  ordered: boolean;
  /** có hoàn lại (cho phép lặp) không */
  replace: boolean;
}

export function countSamples(n: number, k: number, { ordered, replace }: CachLay): number {
  if (k < 0 || n < 0) return 0;
  if (replace) return ordered ? n ** k : choose(n + k - 1, k);
  if (k > n) return 0;
  if (!ordered) return choose(n, k);
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

/** Liệt kê (tối đa `limit` bộ). Bộ không thứ tự được viết tăng dần (không giảm nếu có lặp). */
export function listSamples(n: number, k: number, { ordered, replace }: CachLay, limit = 500): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const used = new Array<boolean>(n + 1).fill(false);
  const rec = (start: number): boolean => {
    if (out.length >= limit) return false;
    if (cur.length === k) {
      out.push([...cur]);
      return out.length < limit;
    }
    const from = ordered ? 1 : start;
    for (let v = from; v <= n; v++) {
      if (!replace && used[v]) continue;
      cur.push(v);
      used[v] = true;
      const go = rec(replace ? v : v + 1);
      cur.pop();
      used[v] = false;
      if (!go) return false;
    }
    return true;
  };
  rec(1);
  return out;
}

/** Công thức (LaTeX) ứng với kiểu lấy mẫu, theo ký hiệu giáo trình Việt Nam. */
export function formulaLatex(n: number, k: number, { ordered, replace }: CachLay): string {
  // Không hoàn lại mà k > n: không có cách nào; (n − k)! với n − k < 0 không xác định.
  if (!replace && k > n) return `${ordered ? 'A' : 'C'}_{${n}}^{${k}} = 0 \\quad (k > n)`;
  if (ordered && !replace) return `A_{${n}}^{${k}} = \\dfrac{${n}!}{(${n}-${k})!}`;
  if (!ordered && !replace) return `C_{${n}}^{${k}} = \\dfrac{${n}!}{${k}!\\,(${n}-${k})!}`;
  if (ordered && replace) return `\\overline{A}_{${n}}^{${k}} = ${n}^{${k}}`;
  return `\\overline{C}_{${n}}^{${k}} = C_{${n + k - 1}}^{${k}}`;
}
