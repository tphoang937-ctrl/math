/**
 * Ánh xạ giữa tập hữu hạn cho bởi mảng: f: {0..m−1} → {0..n−1}, f[x] là ảnh của x.
 * Ánh xạ hợp, đường đi x → f(x) → g(f(x)), nhãn phân loại, đảo chiều mũi tên (ánh xạ ngược).
 * Phân loại đơn/toàn ánh dùng lại thư viện của Cấu trúc rời rạc.
 * Có test: tests/unit/co-so-toan/anh-xa.test.ts.
 */
import { kiemTraAnhXa, phanLoai } from '../../cau-truc-roi-rac/lib/anh-xa';

/** (g ∘ f)[x] = g[f[x]]: tập đích của f phải là tập nguồn của g. */
export function hop(f: number[], g: number[]): number[] {
  return f.map((y) => g[y]!);
}

/** Ánh xạ mới, giống f trừ ảnh của x đổi thành y. */
export function datAnh(f: number[], x: number, y: number): number[] {
  return f.map((v, i) => (i === x ? y : v));
}

/** [x, f(x), g(f(x))]. */
export function duongDi(f: number[], g: number[], x: number): [number, number, number] {
  const y = f[x]!;
  return [x, y, g[y]!];
}

export function nhanPhanLoai(m: number, n: number, f: number[]): string {
  const p = phanLoai(m, n, f);
  if (p.songAnh) return 'song ánh';
  if (p.donAnh) return 'đơn ánh, không toàn ánh';
  if (p.toanAnh) return 'toàn ánh, không đơn ánh';
  return 'không đơn ánh, không toàn ánh';
}

/**
 * Đảo chiều mọi mũi tên của f: được một quan hệ từ Y tới X (cặp [y, x]).
 * Quan hệ đó là ánh xạ khi và chỉ khi f là song ánh; khi đó nó là f⁻¹.
 * thieu: các y không nhận mũi tên nào (f không toàn ánh); thua: các y nhận ≥ 2 mũi tên (f không đơn ánh).
 */
export function daoChieu(n: number, f: number[]) {
  const cap = f.map((y, x) => [y, x] as [number, number]);
  const taoAnh: number[][] = Array.from({ length: n }, () => []);
  f.forEach((y, x) => taoAnh[y]!.push(x));
  const { laAnhXa, thieu, thua } = kiemTraAnhXa(n, cap);
  const nguoc = laAnhXa ? taoAnh.map((ds) => ds[0]!) : null;
  return { cap, taoAnh, laAnhXa, thieu, thua, nguoc };
}

/**
 * f: X → Y, g: Y → Z (|X| = m, |Y| = n, |Z| = p). Các nhận xét về định lí đơn/toàn ánh của tích
 * áp dụng được cho cặp (f, g) đang xét, kể cả nhắc chiều ngược không có trong định lí.
 */
export function nhanXetHop(m: number, n: number, p: number, f: number[], g: number[]): string[] {
  const pf = phanLoai(m, n, f);
  const pg = phanLoai(n, p, g);
  const ph = phanLoai(m, p, hop(f, g));
  const ds: string[] = [];
  if (pf.donAnh && pg.donAnh) ds.push('f, g đơn ánh ⇒ g ∘ f đơn ánh: đúng.');
  if (pf.toanAnh && pg.toanAnh) ds.push('f, g toàn ánh ⇒ g ∘ f toàn ánh: đúng.');
  if (ph.donAnh) {
    ds.push('g ∘ f đơn ánh ⇒ f đơn ánh: đúng, f đơn ánh.');
    if (!pg.donAnh) ds.push('g ∘ f đơn ánh nhưng g không đơn ánh: chiều "⇒ g đơn ánh" không có trong định lí.');
  }
  if (ph.toanAnh) {
    ds.push('g ∘ f toàn ánh ⇒ g toàn ánh: đúng, g toàn ánh.');
    if (!pf.toanAnh) ds.push('g ∘ f toàn ánh nhưng f không toàn ánh: chiều "⇒ f toàn ánh" không có trong định lí.');
  }
  return ds;
}
