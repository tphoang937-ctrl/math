/**
 * Ánh xạ giữa hai tập hữu hạn X = {0..m−1}, Y = {0..n−1}: kiểm tra một quan hệ có là ánh xạ,
 * phân loại đơn/toàn/song ánh kèm lý do, ảnh, nghịch ảnh, đếm số ánh xạ.
 * Có test: tests/unit/cau-truc-roi-rac/anh-xa.test.ts.
 */

/** Quan hệ cho bởi danh sách cặp [x, y]. */
export function kiemTraAnhXa(m: number, cap: [number, number][]) {
  const dem = Array(m).fill(0) as number[];
  for (const [x] of cap) dem[x]! += 1;
  const thieu = dem.flatMap((c, x) => (c === 0 ? [x] : []));
  const thua = dem.flatMap((c, x) => (c > 1 ? [x] : []));
  return { laAnhXa: thieu.length === 0 && thua.length === 0, thieu, thua };
}

/** f[x] = ảnh của x. */
export function phanLoai(m: number, n: number, f: number[]) {
  const taoAnh: number[][] = Array.from({ length: n }, () => []);
  for (let x = 0; x < m; x++) taoAnh[f[x]!]!.push(x);
  const vaCham = taoAnh.filter((ds) => ds.length > 1).map((ds) => ds.slice(0, 2) as [number, number]);
  const khongCoTaoAnh = taoAnh.flatMap((ds, y) => (ds.length === 0 ? [y] : []));
  const donAnh = vaCham.length === 0;
  const toanAnh = khongCoTaoAnh.length === 0;
  return { donAnh, toanAnh, songAnh: donAnh && toanAnh, vaCham, khongCoTaoAnh };
}

export function anh(f: number[], S: number[]): number[] {
  return [...new Set(S.map((x) => f[x]!))].sort((a, b) => a - b);
}

export function nghichAnh(f: number[], T: number[]): number[] {
  const t = new Set(T);
  return f.flatMap((y, x) => (t.has(y) ? [x] : []));
}

function C(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

export function demAnhXa(m: number, n: number) {
  return n ** m;
}

export function demDonAnh(m: number, n: number) {
  if (m > n) return 0;
  let r = 1;
  for (let i = 0; i < m; i++) r *= n - i;
  return r;
}

/** Nguyên lý bù trừ: Σ (−1)^i C(n, i) (n − i)^m. */
export function demToanAnh(m: number, n: number) {
  let s = 0;
  for (let i = 0; i <= n; i++) s += (i % 2 ? -1 : 1) * C(n, i) * (n - i) ** m;
  return s;
}

export function demSongAnh(m: number, n: number) {
  return m === n ? demDonAnh(m, n) : 0;
}

/** Ảnh của S qua quan hệ (chưa cần là ánh xạ): mọi y có mũi tên từ một phần tử của S. */
export function anhQuanHe(cap: [number, number][], S: number[]): number[] {
  const s = new Set(S);
  return [...new Set(cap.flatMap(([x, y]) => (s.has(x) ? [y] : [])))].sort((a, b) => a - b);
}

/** Tạo ảnh của T qua quan hệ: mọi x có ít nhất một mũi tên rơi vào T. */
export function taoAnhQuanHe(cap: [number, number][], T: number[]): number[] {
  const t = new Set(T);
  return [...new Set(cap.flatMap(([x, y]) => (t.has(y) ? [x] : [])))].sort((a, b) => a - b);
}

/**
 * Xét quan hệ chỉ trên các phần tử đang có mặt: X, Y là danh sách chỉ số (gốc) đang bật.
 * Mũi tên có đầu mút bị tắt bị bỏ qua. Mọi chỉ số trả về là chỉ số gốc.
 * X rỗng: ánh xạ rỗng (đơn ánh; toàn ánh khi và chỉ khi Y rỗng).
 */
export function xetTrenTapCon(cap: [number, number][], X: number[], Y: number[]) {
  const coX = new Set(X);
  const coY = new Set(Y);
  const conLai = cap.filter(([x, y]) => coX.has(x) && coY.has(y));
  const xs = [...X].sort((a, b) => a - b);
  const ys = [...Y].sort((a, b) => a - b);
  const dem = new Map(xs.map((x) => [x, 0]));
  for (const [x] of conLai) dem.set(x, dem.get(x)! + 1);
  const thieu = xs.filter((x) => dem.get(x) === 0);
  const thua = xs.filter((x) => dem.get(x)! > 1);
  const laAnhXa = thieu.length === 0 && thua.length === 0;
  const coBan = { cap: conLai, laAnhXa, thieu, thua };
  if (!laAnhXa) return { ...coBan, f: null };
  const f: Record<number, number> = {};
  for (const [x, y] of conLai) f[x] = y;
  const taoAnh = new Map<number, number[]>(ys.map((y) => [y, []]));
  for (const x of xs) taoAnh.get(f[x]!)!.push(x);
  const vaCham = [...taoAnh.values()].filter((d) => d.length > 1).map((d) => d.slice(0, 2) as [number, number]);
  const khongCoTaoAnh = ys.filter((y) => taoAnh.get(y)!.length === 0);
  const donAnh = vaCham.length === 0;
  const toanAnh = khongCoTaoAnh.length === 0;
  return { ...coBan, f, donAnh, toanAnh, songAnh: donAnh && toanAnh, vaCham, khongCoTaoAnh };
}
