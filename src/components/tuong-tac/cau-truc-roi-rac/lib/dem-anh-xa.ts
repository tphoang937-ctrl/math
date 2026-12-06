/**
 * Liệt kê và đếm ánh xạ giữa hai tập hữu hạn (bài Đơn ánh, toàn ánh, song ánh).
 * Có test: tests/unit/cau-truc-roi-rac/dem-anh-xa.test.ts.
 */
import { phanLoai } from "./anh-xa";

/** Mọi ánh xạ {0..m−1} → {0..n−1}, mỗi ánh xạ là mảng f với f[x] = ảnh của x; thứ tự từ điển. */
export function lietKeAnhXa(m: number, n: number): number[][] {
  let ds: number[][] = [[]];
  for (let i = 0; i < m; i++)
    ds = ds.flatMap((f) => Array.from({ length: n }, (_, y) => [...f, y]));
  return ds;
}

/** Đếm bằng cách liệt kê: tổng số ánh xạ, số đơn ánh, toàn ánh, song ánh. */
export function thongKeAnhXa(m: number, n: number) {
  let don = 0;
  let toan = 0;
  let song = 0;
  const ds = lietKeAnhXa(m, n);
  for (const f of ds) {
    const p = phanLoai(m, n, f);
    if (p.donAnh) don++;
    if (p.toanAnh) toan++;
    if (p.songAnh) song++;
  }
  return { tong: ds.length, don, toan, song };
}

function toHop(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Số hạng thứ i của công thức bù trừ: (−1)^i C(n, i) (n − i)^m, i = 0..n. */
export function soHangToanAnh(m: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const th = toHop(n, i);
    const lt = (n - i) ** m;
    const v = (i % 2 ? -1 : 1) * th * lt;
    return { i, toHop: th, luyThua: lt, giaTri: v === 0 ? 0 : v };
  });
}
