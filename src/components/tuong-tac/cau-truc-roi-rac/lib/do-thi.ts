/**
 * Thư viện đồ thị cho chương Lý thuyết đồ thị (môn Cấu trúc rời rạc).
 * Đỉnh đánh số 0..n-1 (nhãn hiển thị ở `nhan`), cạnh có thể song song, có khuyên, có trọng số.
 * Quy ước:
 *  - bậc (vô hướng): khuyên góp 2; ma trận kề: khuyên ghi 1 trên đường chéo;
 *  - ma trận liên thuộc: vô hướng 1 (khuyên 2), có hướng 1 ở đỉnh đầu, −1 ở đỉnh cuối;
 *  - khi có nhiều lựa chọn (duyệt, tìm chu trình), luôn chọn đỉnh có chỉ số nhỏ nhất trước.
 */

export interface Canh {
  u: number;
  v: number;
  w: number;
}

export interface DoThi {
  nhan: string[];
  canh: Canh[];
  coHuong: boolean;
}

export type CanhNhap = [string, string] | [string, string, number];

export function taoDoThi(nhan: string[], canh: CanhNhap[], coHuong = false): DoThi {
  const chiSo = new Map(nhan.map((t, i) => [t, i]));
  const tim = (t: string) => {
    const i = chiSo.get(t);
    if (i === undefined) throw new Error(`Không có đỉnh "${t}"`);
    return i;
  };
  return { nhan: [...nhan], canh: canh.map(([a, b, w]) => ({ u: tim(a), v: tim(b), w: w ?? 1 })), coHuong };
}

/** Đọc "A-B 3, B-C" (vô hướng) hoặc "A>B 4; A>C 2" (có hướng). Nhãn đỉnh theo thứ tự xuất hiện. */
export function docDanhSachCanh(text: string): DoThi {
  const muc = text
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nhan: string[] = [];
  const canh: CanhNhap[] = [];
  let kieu: '-' | '>' | null = null;
  for (const m of muc) {
    const r = /^([^\s>-]+)\s*([->])\s*([^\s>-]+)(?:\s+(-?\d+(?:[.,]\d+)?))?$/.exec(m);
    if (!r) throw new Error(`Không đọc được cạnh "${m}"`);
    const [, a, k, b, w] = r as unknown as [string, string, '-' | '>', string, string | undefined];
    if (kieu && kieu !== k) throw new Error('Không trộn cạnh vô hướng (-) và cung có hướng (>)');
    kieu = k;
    for (const t of [a, b]) if (!nhan.includes(t)) nhan.push(t);
    canh.push(w === undefined ? [a, b] : [a, b, Number(w.replace(',', '.'))]);
  }
  return taoDoThi(nhan, canh, kieu === '>');
}

const day = (n: number) => Array.from({ length: n }, (_, i) => i);

export function doThiDayDu(n: number): DoThi {
  const c: CanhNhap[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c.push([String(i + 1), String(j + 1)]);
  return taoDoThi(day(n).map((i) => String(i + 1)), c);
}

export function doThiHaiPhiaDayDu(m: number, n: number): DoThi {
  const nhan = [...day(m).map((i) => `a${i + 1}`), ...day(n).map((j) => `b${j + 1}`)];
  const c: CanhNhap[] = [];
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) c.push([`a${i + 1}`, `b${j + 1}`]);
  return taoDoThi(nhan, c);
}

export function doThiVong(n: number): DoThi {
  const nhan = day(n).map((i) => String(i + 1));
  return taoDoThi(nhan, day(n).map((i) => [nhan[i]!, nhan[(i + 1) % n]!]));
}

/** Bánh xe W_n: vòng C_n cộng một đỉnh tâm (nhãn "0") nối với mọi đỉnh của vòng. */
export function doThiBanhXe(n: number): DoThi {
  const v = doThiVong(n);
  return taoDoThi(['0', ...v.nhan], [...v.canh.map((c) => [v.nhan[c.u]!, v.nhan[c.v]!] as CanhNhap), ...v.nhan.map((t) => ['0', t] as CanhNhap)]);
}

/** Khối lập phương Q_k: đỉnh là xâu nhị phân độ dài k, kề khi khác đúng một bit. */
export function doThiLapPhuong(k: number): DoThi {
  const n = 1 << k;
  const nhan = day(n).map((i) => i.toString(2).padStart(k, '0'));
  const c: CanhNhap[] = [];
  for (let i = 0; i < n; i++) for (let b = 0; b < k; b++) if (i < (i ^ (1 << b))) c.push([nhan[i]!, nhan[i ^ (1 << b)]!]);
  return taoDoThi(nhan, c);
}

const n = (g: DoThi) => g.nhan.length;

export function bacRa(g: DoThi): number[] {
  const d = Array(n(g)).fill(0) as number[];
  for (const c of g.canh) d[c.u]!++;
  return d;
}

export function bacVao(g: DoThi): number[] {
  const d = Array(n(g)).fill(0) as number[];
  for (const c of g.canh) d[c.v]!++;
  return d;
}

/** Bậc: vô hướng thì số đầu mút cạnh tại đỉnh (khuyên góp 2); có hướng thì bậc vào + bậc ra. */
export function bac(g: DoThi): number[] {
  const d = Array(n(g)).fill(0) as number[];
  for (const c of g.canh) {
    d[c.u]!++;
    d[c.v]!++;
  }
  return d;
}

export function laDonDoThi(g: DoThi): boolean {
  const da = new Set<string>();
  for (const c of g.canh) {
    if (c.u === c.v) return false;
    const k = g.coHuong ? `${c.u}>${c.v}` : `${Math.min(c.u, c.v)}-${Math.max(c.u, c.v)}`;
    if (da.has(k)) return false;
    da.add(k);
  }
  return true;
}

export function maTranKe(g: DoThi): number[][] {
  const A = day(n(g)).map(() => Array(n(g)).fill(0) as number[]);
  for (const c of g.canh) {
    A[c.u]![c.v]!++;
    if (!g.coHuong && c.u !== c.v) A[c.v]![c.u]!++;
  }
  return A;
}

export function maTranLienThuoc(g: DoThi): number[][] {
  const M = day(n(g)).map(() => Array(g.canh.length).fill(0) as number[]);
  g.canh.forEach((c, j) => {
    if (c.u === c.v) M[c.u]![j] = 2;
    else if (g.coHuong) {
      M[c.u]![j] = 1;
      M[c.v]![j] = -1;
    } else {
      M[c.u]![j] = 1;
      M[c.v]![j] = 1;
    }
  });
  return M;
}

/** Danh sách kề (không lặp đỉnh), xếp tăng; có hướng thì chỉ đỉnh kề sau. */
export function danhSachKe(g: DoThi): number[][] {
  const L = day(n(g)).map(() => new Set<number>());
  for (const c of g.canh) {
    L[c.u]!.add(c.v);
    if (!g.coHuong) L[c.v]!.add(c.u);
  }
  return L.map((s) => [...s].sort((a, b) => a - b));
}

/** Danh sách kề kèm chỉ số cạnh: [đỉnh kề, chỉ số cạnh], xếp theo đỉnh rồi theo cạnh. */
export function keVoiCanh(g: DoThi, voHuong = !g.coHuong): [number, number][][] {
  const L = day(n(g)).map(() => [] as [number, number][]);
  g.canh.forEach((c, i) => {
    L[c.u]!.push([c.v, i]);
    if (voHuong && c.u !== c.v) L[c.v]!.push([c.u, i]);
  });
  for (const l of L) l.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return L;
}

export interface BuocDuyet {
  /** tham: đỉnh vừa được thăm (theo cạnh từ `tu`); xong: đỉnh đã xét hết đỉnh kề */
  loai: 'tham' | 'xong';
  dinh: number;
  tu: number | null;
  /** hàng đợi (BFS) hoặc ngăn xếp (DFS, đáy → đỉnh) ngay sau bước này */
  cho: number[];
  daTham: number[];
}

export interface KetQuaDuyet {
  thuTu: number[];
  cha: (number | null)[];
  /** BFS: số cạnh ít nhất từ đỉnh xuất phát (−1 nếu không tới được); DFS: độ sâu trên cây DFS */
  muc: number[];
  buoc: BuocDuyet[];
}

export function duyetBFS(g: DoThi, s: number): KetQuaDuyet {
  const L = danhSachKe(g);
  const cha: (number | null)[] = Array(n(g)).fill(null);
  const muc = Array(n(g)).fill(-1) as number[];
  const thuTu = [s];
  const buoc: BuocDuyet[] = [];
  const q = [s];
  muc[s] = 0;
  buoc.push({ loai: 'tham', dinh: s, tu: null, cho: [...q], daTham: [...thuTu] });
  while (q.length) {
    const u = q.shift()!;
    for (const v of L[u]!) {
      if (muc[v] !== -1) continue;
      muc[v] = muc[u]! + 1;
      cha[v] = u;
      thuTu.push(v);
      q.push(v);
      buoc.push({ loai: 'tham', dinh: v, tu: u, cho: [...q], daTham: [...thuTu] });
    }
    buoc.push({ loai: 'xong', dinh: u, tu: null, cho: [...q], daTham: [...thuTu] });
  }
  return { thuTu, cha, muc, buoc };
}

export function duyetDFS(g: DoThi, s: number): KetQuaDuyet {
  const L = danhSachKe(g);
  const cha: (number | null)[] = Array(n(g)).fill(null);
  const muc = Array(n(g)).fill(-1) as number[];
  const thuTu: number[] = [];
  const buoc: BuocDuyet[] = [];
  const st: number[] = [];
  const tham = (v: number, tu: number | null) => {
    muc[v] = tu === null ? 0 : muc[tu]! + 1;
    cha[v] = tu;
    thuTu.push(v);
    st.push(v);
    buoc.push({ loai: 'tham', dinh: v, tu, cho: [...st], daTham: [...thuTu] });
  };
  tham(s, null);
  const conTro = Array(n(g)).fill(0) as number[];
  while (st.length) {
    const u = st[st.length - 1]!;
    const ke = L[u]!;
    while (conTro[u]! < ke.length && muc[ke[conTro[u]!]!] !== -1) conTro[u]!++;
    if (conTro[u]! < ke.length) tham(ke[conTro[u]!]!, u);
    else {
      st.pop();
      buoc.push({ loai: 'xong', dinh: u, tu: null, cho: [...st], daTham: [...thuTu] });
    }
  }
  return { thuTu, cha, muc, buoc };
}

/** Thành phần liên thông (với đồ thị có hướng: liên thông yếu). Mỗi thành phần xếp tăng; xếp theo đỉnh nhỏ nhất. */
export function thanhPhanLienThong(g: DoThi): number[][] {
  const vo: DoThi = { ...g, coHuong: false };
  const da = Array(n(g)).fill(false) as boolean[];
  const kq: number[][] = [];
  for (let s = 0; s < n(g); s++) {
    if (da[s]) continue;
    const tp = duyetBFS(vo, s).thuTu;
    for (const v of tp) da[v] = true;
    kq.push([...tp].sort((a, b) => a - b));
  }
  return kq;
}

export function laLienThong(g: DoThi): boolean {
  return n(g) === 0 || thanhPhanLienThong(g).length === 1;
}

/** Thành phần liên thông mạnh (Kosaraju). */
export function lienThongManh(g: DoThi): number[][] {
  const L = danhSachKe(g);
  const nguoc: DoThi = { ...g, canh: g.canh.map((c) => ({ ...c, u: c.v, v: c.u })) };
  const Ln = danhSachKe(nguoc);
  const da = Array(n(g)).fill(false) as boolean[];
  const xongTheoThuTu: number[] = [];
  const dfs1 = (u: number) => {
    da[u] = true;
    for (const v of L[u]!) if (!da[v]) dfs1(v);
    xongTheoThuTu.push(u);
  };
  for (let s = 0; s < n(g); s++) if (!da[s]) dfs1(s);
  const thuoc = Array(n(g)).fill(-1) as number[];
  const kq: number[][] = [];
  const dfs2 = (u: number, k: number) => {
    thuoc[u] = k;
    kq[k]!.push(u);
    for (const v of Ln[u]!) if (thuoc[v] === -1) dfs2(v, k);
  };
  for (let i = xongTheoThuTu.length - 1; i >= 0; i--) {
    const u = xongTheoThuTu[i]!;
    if (thuoc[u] === -1) {
      kq.push([]);
      dfs2(u, kq.length - 1);
    }
  }
  return kq.map((t) => t.sort((a, b) => a - b)).sort((a, b) => a[0]! - b[0]!);
}

function soThanhPhanBo(g: DoThi, boDinh: number | null, boCanh: number | null): number {
  const con: DoThi = { ...g, coHuong: false, canh: g.canh.filter((c, i) => i !== boCanh && c.u !== boDinh && c.v !== boDinh) };
  return thanhPhanLienThong(con).filter((t) => !(t.length === 1 && t[0] === boDinh)).length;
}

/** Chỉ số các cạnh là cầu (bỏ đi làm tăng số thành phần liên thông). */
export function cau(g: DoThi): number[] {
  const goc = soThanhPhanBo(g, null, null);
  return g.canh.map((_, i) => i).filter((i) => g.canh[i]!.u !== g.canh[i]!.v && soThanhPhanBo(g, null, i) > goc);
}

/** Đỉnh khớp (bỏ đỉnh cùng các cạnh liên thuộc làm tăng số thành phần liên thông). */
export function dinhKhop(g: DoThi): number[] {
  const goc = soThanhPhanBo(g, null, null);
  return day(n(g)).filter((v) => soThanhPhanBo(g, v, null) > goc);
}

/** Thuật toán Havel–Hakimi: dãy có là dãy bậc của một đơn đồ thị không; `buoc` là các dãy sau mỗi lần rút gọn. */
export function dayBacCoDoThi(d: number[]): { duoc: boolean; buoc: number[][] } {
  const buoc: number[][] = [[...d]];
  if (d.reduce((a, b) => a + b, 0) % 2 === 1 || d.some((x) => x < 0)) return { duoc: false, buoc };
  let s = [...d];
  for (;;) {
    s = s.filter((x) => x > 0).sort((a, b) => b - a);
    if (!s.length) return { duoc: true, buoc };
    const k = s.shift()!;
    if (k > s.length) return { duoc: false, buoc };
    for (let i = 0; i < k; i++) s[i]!--;
    if (s.some((x) => x < 0)) return { duoc: false, buoc };
    buoc.push([...s]);
  }
}

/** Tìm một đẳng cấu f (f[i] = đỉnh của g2 ứng với đỉnh i của g1), hoặc null. Vét cạn có cắt tỉa theo bậc; dùng cho đồ thị nhỏ. */
export function dangCau(g1: DoThi, g2: DoThi): number[] | null {
  const m = n(g1);
  if (m !== n(g2) || g1.canh.length !== g2.canh.length || g1.coHuong !== g2.coHuong) return null;
  const A = maTranKe(g1);
  const B = maTranKe(g2);
  const d1 = bac(g1);
  const d2 = bac(g2);
  if ([...d1].sort().join() !== [...d2].sort().join()) return null;
  const f = Array(m).fill(-1) as number[];
  const dung = Array(m).fill(false) as boolean[];
  const thu = (i: number): boolean => {
    if (i === m) return true;
    for (let j = 0; j < m; j++) {
      if (dung[j] || d1[i] !== d2[j] || A[i]![i] !== B[j]![j]) continue;
      let ok = true;
      for (let k = 0; k < i && ok; k++) ok = A[i]![k] === B[j]![f[k]!] && A[k]![i] === B[f[k]!]![j];
      if (!ok) continue;
      f[i] = j;
      dung[j] = true;
      if (thu(i + 1)) return true;
      dung[j] = false;
    }
    return false;
  };
  return thu(0) ? f : null;
}

export interface PhanLoaiEuler {
  loai: 'chu-trinh' | 'duong-di' | 'khong';
  /** vô hướng: các đỉnh bậc lẻ; có hướng: các đỉnh có bậc vào ≠ bậc ra */
  dinhLe: number[];
  lyDo: string;
}

function canhLienThong(g: DoThi): boolean {
  const d = bac(g);
  const tp = thanhPhanLienThong(g).filter((t) => t.some((v) => d[v]! > 0));
  return tp.length <= 1;
}

export function phanLoaiEuler(g: DoThi): PhanLoaiEuler {
  if (!g.canh.length) return { loai: 'khong', dinhLe: [], lyDo: 'Đồ thị không có cạnh.' };
  if (g.coHuong) {
    const vao = bacVao(g);
    const ra = bacRa(g);
    const lech = day(n(g)).filter((v) => vao[v] !== ra[v]);
    if (!canhLienThong(g)) return { loai: 'khong', dinhLe: lech, lyDo: 'Các cung không cùng nằm trong một thành phần liên thông (yếu).' };
    if (!lech.length) return { loai: 'chu-trinh', dinhLe: lech, lyDo: 'Liên thông yếu và mọi đỉnh có bậc vào bằng bậc ra.' };
    const dau = lech.filter((v) => ra[v]! - vao[v]! === 1);
    const cuoi = lech.filter((v) => vao[v]! - ra[v]! === 1);
    if (lech.length === 2 && dau.length === 1 && cuoi.length === 1)
      return { loai: 'duong-di', dinhLe: lech, lyDo: 'Đúng một đỉnh có bậc ra hơn bậc vào 1 (điểm đầu) và một đỉnh có bậc vào hơn bậc ra 1 (điểm cuối).' };
    return { loai: 'khong', dinhLe: lech, lyDo: 'Có đỉnh mà bậc vào và bậc ra chênh lệch không đúng điều kiện.' };
  }
  const d = bac(g);
  const le = day(n(g)).filter((v) => d[v]! % 2 === 1);
  if (!canhLienThong(g)) return { loai: 'khong', dinhLe: le, lyDo: 'Các cạnh không cùng nằm trong một thành phần liên thông.' };
  if (le.length === 0) return { loai: 'chu-trinh', dinhLe: le, lyDo: 'Liên thông và mọi đỉnh có bậc chẵn.' };
  if (le.length === 2) return { loai: 'duong-di', dinhLe: le, lyDo: 'Liên thông và có đúng hai đỉnh bậc lẻ.' };
  return { loai: 'khong', dinhLe: le, lyDo: `Có ${le.length} đỉnh bậc lẻ (cần 0 hoặc 2).` };
}

/** Thuật toán Hierholzer: chu trình hoặc đường đi Euler (dãy đỉnh và dãy chỉ số cạnh), hoặc null. */
export function timEuler(g: DoThi): { dinh: number[]; canh: number[] } | null {
  const pl = phanLoaiEuler(g);
  if (pl.loai === 'khong') return null;
  let s: number;
  if (pl.loai === 'duong-di') s = g.coHuong ? pl.dinhLe.find((v) => bacRa(g)[v]! > bacVao(g)[v]!)! : pl.dinhLe[0]!;
  else s = bac(g).findIndex((x) => x > 0);
  const L = keVoiCanh(g);
  const daDung = Array(g.canh.length).fill(false) as boolean[];
  const ptr = Array(n(g)).fill(0) as number[];
  const st: [number, number][] = [[s, -1]];
  const dinh: number[] = [];
  const canh: number[] = [];
  while (st.length) {
    const [u] = st[st.length - 1]!;
    const l = L[u]!;
    while (ptr[u]! < l.length && daDung[l[ptr[u]!]![1]]) ptr[u]!++;
    if (ptr[u]! < l.length) {
      const [v, ci] = l[ptr[u]!]!;
      daDung[ci] = true;
      st.push([v, ci]);
    } else {
      const [v, ci] = st.pop()!;
      dinh.push(v);
      if (ci >= 0) canh.push(ci);
    }
  }
  dinh.reverse();
  canh.reverse();
  return { dinh, canh };
}

function ke(g: DoThi): boolean[][] {
  const A = maTranKe(g);
  return A.map((h, i) => h.map((x, j) => x > 0 || (!g.coHuong && A[j]![i]! > 0)));
}

function quayLuiHamilton(g: DoThi, kin: boolean): number[] | null {
  const m = n(g);
  if (m === 0) return null;
  const K = ke(g);
  const duong: number[] = [];
  const dung = Array(m).fill(false) as boolean[];
  const thu = (u: number): boolean => {
    duong.push(u);
    dung[u] = true;
    if (duong.length === m) {
      if (!kin || (m >= 3 && K[u]![duong[0]!]) || (m === 1 && kin)) return true;
    } else {
      for (let v = 0; v < m; v++) if (!dung[v] && K[u]![v] && thu(v)) return true;
    }
    duong.pop();
    dung[u] = false;
    return false;
  };
  const batDau = kin ? [0] : day(m);
  for (const s of batDau) if (thu(s)) return duong;
  return null;
}

/** Một chu trình Hamilton (dãy đỉnh, không lặp lại đỉnh đầu ở cuối), bắt đầu từ đỉnh 0; null nếu không có. */
export function timChuTrinhHamilton(g: DoThi): number[] | null {
  return quayLuiHamilton(g, true);
}

export function timDuongHamilton(g: DoThi): number[] | null {
  return quayLuiHamilton(g, false);
}

/** Định lý Dirac: đơn đồ thị n ≥ 3 đỉnh, mọi đỉnh bậc ≥ n/2 thì có chu trình Hamilton. */
export function kiemTraDirac(g: DoThi): { thoa: boolean; bacMin: number; n: number } {
  const d = bac(g);
  const bacMin = Math.min(...d);
  return { thoa: n(g) >= 3 && laDonDoThi(g) && 2 * bacMin >= n(g), bacMin, n: n(g) };
}

/** Định lý Ore: đơn đồ thị n ≥ 3, mọi cặp đỉnh không kề u, v có deg u + deg v ≥ n. Trả về cặp vi phạm đầu tiên nếu có. */
export function kiemTraOre(g: DoThi): { thoa: boolean; capViPham: [number, number] | null } {
  const d = bac(g);
  const K = ke(g);
  const m = n(g);
  for (let u = 0; u < m; u++)
    for (let v = u + 1; v < m; v++) if (!K[u]![v] && d[u]! + d[v]! < m) return { thoa: false, capViPham: [u, v] };
  return { thoa: m >= 3 && laDonDoThi(g), capViPham: null };
}
