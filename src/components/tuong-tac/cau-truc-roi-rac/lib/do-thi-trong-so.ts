/**
 * Thư viện đồ thị (phần hai): đường đi ngắn nhất (Dijkstra, Floyd), cây và cây khung nhỏ nhất
 * (Kruskal, Prim, số cây khung, mã Prüfer), tô màu (tham lam, Welsh–Powell, sắc số, hai phía), đồ thị phẳng.
 * Khi có nhiều lựa chọn ngang nhau, luôn chọn đỉnh / cạnh có chỉ số nhỏ nhất.
 */
import { danhSachKe, keVoiCanh, laLienThong, maTranKe, type DoThi } from './do-thi';

const day = (n: number) => Array.from({ length: n }, (_, i) => i);

export interface BuocDijkstra {
  /** đỉnh được cố định nhãn ở bước này */
  chon: number;
  /** nhãn khoảng cách sau khi cập nhật từ `chon` */
  d: number[];
  truoc: (number | null)[];
  daCoDinh: number[];
  /** các đỉnh có nhãn giảm ở bước này */
  capNhat: number[];
}

export function dijkstra(g: DoThi, s: number): { d: number[]; truoc: (number | null)[]; buoc: BuocDijkstra[] } {
  if (g.canh.some((c) => c.w < 0)) throw new Error('Dijkstra không dùng được khi có trọng số âm');
  const n = g.nhan.length;
  const d = Array(n).fill(Infinity) as number[];
  const truoc: (number | null)[] = Array(n).fill(null);
  const coDinh = Array(n).fill(false) as boolean[];
  const L = keVoiCanh(g);
  const buoc: BuocDijkstra[] = [];
  d[s] = 0;
  for (;;) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!coDinh[v] && d[v]! < Infinity && (u < 0 || d[v]! < d[u]!)) u = v;
    if (u < 0) break;
    coDinh[u] = true;
    const capNhat = new Set<number>();
    for (const [v, ci] of L[u]!) {
      if (coDinh[v]) continue;
      const moi = d[u]! + g.canh[ci]!.w;
      if (moi < d[v]!) {
        d[v] = moi;
        truoc[v] = u;
        capNhat.add(v);
      }
    }
    buoc.push({ chon: u, d: [...d], truoc: [...truoc], daCoDinh: day(n).filter((v) => coDinh[v]), capNhat: [...capNhat].sort((a, b) => a - b) });
  }
  return { d, truoc, buoc };
}

/** Lần ngược mảng `truoc` từ t về s; null nếu t không tới được. */
export function duongDi(truoc: (number | null)[], s: number, t: number): number[] | null {
  const p = [t];
  let v = t;
  while (v !== s) {
    const u = truoc[v];
    if (u === null || u === undefined) return null;
    p.push(u);
    v = u;
    if (p.length > truoc.length) return null;
  }
  return p.reverse();
}

/** Floyd–Warshall: ma trận khoảng cách mọi cặp đỉnh (cho phép trọng số âm), báo chu trình âm. */
export function floyd(g: DoThi): { D: number[][]; chuTrinhAm: boolean } {
  const n = g.nhan.length;
  const D = day(n).map((i) => day(n).map((j) => (i === j ? 0 : Infinity)));
  for (const c of g.canh) {
    D[c.u]![c.v] = Math.min(D[c.u]![c.v]!, c.w);
    if (!g.coHuong) D[c.v]![c.u] = Math.min(D[c.v]![c.u]!, c.w);
  }
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) if (D[i]![k]! + D[k]![j]! < D[i]![j]!) D[i]![j] = D[i]![k]! + D[k]![j]!;
  return { D, chuTrinhAm: day(n).some((i) => D[i]![i]! < 0) };
}

class TapRoi {
  cha: number[];
  constructor(n: number) {
    this.cha = day(n);
  }
  goc(x: number): number {
    while (this.cha[x] !== x) x = this.cha[x] = this.cha[this.cha[x]!]!;
    return x;
  }
  hop(a: number, b: number): boolean {
    const [x, y] = [this.goc(a), this.goc(b)];
    if (x === y) return false;
    this.cha[Math.max(x, y)] = Math.min(x, y);
    return true;
  }
}

/** Cây: đồ thị vô hướng liên thông, không có chu trình (kể cả khuyên và cạnh song song). */
export function laCay(g: DoThi): boolean {
  if (g.canh.length !== g.nhan.length - 1) return false;
  const t = new TapRoi(g.nhan.length);
  return g.canh.every((c) => t.hop(c.u, c.v)) && laLienThong(g);
}

export interface BuocKruskal {
  canh: number;
  /** true: nhận vào cây; false: loại vì tạo chu trình */
  nhan: boolean;
}

export function kruskal(g: DoThi): { canh: number[]; tong: number; lienThong: boolean; buoc: BuocKruskal[] } {
  const n = g.nhan.length;
  const thuTu = g.canh.map((_, i) => i).sort((a, b) => g.canh[a]!.w - g.canh[b]!.w || a - b);
  const t = new TapRoi(n);
  const canh: number[] = [];
  const buoc: BuocKruskal[] = [];
  for (const i of thuTu) {
    if (canh.length === n - 1) break;
    const c = g.canh[i]!;
    const nhan = c.u !== c.v && t.hop(c.u, c.v);
    buoc.push({ canh: i, nhan });
    if (nhan) canh.push(i);
  }
  return { canh, tong: canh.reduce((s, i) => s + g.canh[i]!.w, 0), lienThong: canh.length === n - 1, buoc };
}

export function prim(g: DoThi, s = 0): { canh: number[]; tong: number; buoc: { canh: number; them: number }[] } {
  const n = g.nhan.length;
  const trong = Array(n).fill(false) as boolean[];
  trong[s] = true;
  const canh: number[] = [];
  const buoc: { canh: number; them: number }[] = [];
  for (;;) {
    let tot = -1;
    g.canh.forEach((c, i) => {
      if (trong[c.u] === trong[c.v]) return;
      if (tot < 0 || c.w < g.canh[tot]!.w) tot = i;
    });
    if (tot < 0) break;
    const c = g.canh[tot]!;
    const them = trong[c.u] ? c.v : c.u;
    trong[them] = true;
    canh.push(tot);
    buoc.push({ canh: tot, them });
  }
  return { canh, tong: canh.reduce((x, i) => x + g.canh[i]!.w, 0), buoc };
}

/** Định thức của ma trận nguyên bằng thuật toán Bareiss (chính xác, không dùng phân số). */
function dinhThucNguyen(M: number[][]): number {
  const n = M.length;
  if (n === 0) return 1;
  const A = M.map((h) => h.map(BigInt));
  let dau = 1n;
  let truoc = 1n;
  for (let k = 0; k < n - 1; k++) {
    if (A[k]![k] === 0n) {
      const r = A.findIndex((h, i) => i > k && h[k] !== 0n);
      if (r < 0) return 0;
      [A[k], A[r]] = [A[r]!, A[k]!];
      dau = -dau;
    }
    for (let i = k + 1; i < n; i++)
      for (let j = k + 1; j < n; j++) A[i]![j] = (A[i]![j]! * A[k]![k]! - A[i]![k]! * A[k]![j]!) / truoc;
    truoc = A[k]![k]!;
  }
  return Number(dau * A[n - 1]![n - 1]!);
}

/** Số cây khung (định lý ma trận cây Kirchhoff): định thức của ma trận Laplace bỏ một hàng một cột. */
export function soCayKhung(g: DoThi): number {
  const n = g.nhan.length;
  if (n === 1) return 1;
  const A = maTranKe({ ...g, coHuong: false });
  const Lap = day(n).map((i) => day(n).map((j) => (i === j ? A[i]!.reduce((s, x, k) => s + (k === i ? 0 : x), 0) : -A[i]![j]!)));
  return dinhThucNguyen(Lap.slice(1).map((h) => h.slice(1)));
}

/** Mã Prüfer của một cây có nhãn là các số 1..n. */
export function maPrufer(g: DoThi): number[] {
  const n = g.nhan.length;
  const so = g.nhan.map(Number);
  const ke = danhSachKe(g).map((l) => new Set(l));
  const con = new Set(day(n));
  const ma: number[] = [];
  while (con.size > 2) {
    let la = -1;
    for (const v of con) if (ke[v]!.size === 1 && (la < 0 || so[v]! < so[la]!)) la = v;
    const [cha] = [...ke[la]!];
    ma.push(so[cha!]!);
    ke[cha!]!.delete(la);
    con.delete(la);
  }
  return ma;
}

/** Dựng cây trên đỉnh 1..n từ mã Prüfer (độ dài n − 2); trả về danh sách cạnh. */
export function tuMaPrufer(ma: number[], n: number): [number, number][] {
  const bac = Array(n + 1).fill(1) as number[];
  for (const x of ma) bac[x]!++;
  const canh: [number, number][] = [];
  for (const x of ma) {
    let la = 1;
    while (bac[la] !== 1) la++;
    canh.push([la, x]);
    bac[la]!--;
    bac[x]!--;
  }
  const con = day(n + 1).filter((v) => v >= 1 && bac[v] === 1);
  canh.push([con[0]!, con[1]!]);
  return canh;
}

/** Tô màu tham lam theo thứ tự cho trước: mỗi đỉnh nhận màu nhỏ nhất chưa có ở các đỉnh kề đã tô. */
export function toMauThamLam(g: DoThi, thuTu: number[] = day(g.nhan.length)): number[] {
  const L = danhSachKe({ ...g, coHuong: false });
  const mau = Array(g.nhan.length).fill(-1) as number[];
  for (const v of thuTu) {
    const dung = new Set(L[v]!.map((u) => mau[u]));
    let c = 0;
    while (dung.has(c)) c++;
    mau[v] = c;
  }
  return mau;
}

/** Welsh–Powell: xếp đỉnh theo bậc giảm dần; lần lượt dùng từng màu cho mọi đỉnh chưa tô không kề đỉnh đã tô màu đó. */
export function welshPowell(g: DoThi): { mau: number[]; thuTu: number[] } {
  const L = danhSachKe({ ...g, coHuong: false });
  const thuTu = day(g.nhan.length).sort((a, b) => L[b]!.length - L[a]!.length || a - b);
  const mau = Array(g.nhan.length).fill(-1) as number[];
  let c = 0;
  while (mau.some((x) => x < 0)) {
    for (const v of thuTu) if (mau[v]! < 0 && !L[v]!.some((u) => mau[u] === c)) mau[v] = c;
    c++;
  }
  return { mau, thuTu };
}

/** Chỉ số các cạnh (không là khuyên) có hai đầu cùng màu. */
export function xungDotMau(g: DoThi, mau: number[]): number[] {
  return g.canh.map((_, i) => i).filter((i) => {
    const c = g.canh[i]!;
    return c.u !== c.v && mau[c.u] !== undefined && mau[c.u]! >= 0 && mau[c.u] === mau[c.v];
  });
}

/** Sắc số χ(G) và một cách tô tối ưu (quay lui; dùng cho đồ thị nhỏ). */
export function sacSo(g: DoThi): { k: number; mau: number[] } {
  const n = g.nhan.length;
  if (n === 0) return { k: 0, mau: [] };
  const L = danhSachKe({ ...g, coHuong: false });
  const thuTu = day(n).sort((a, b) => L[b]!.length - L[a]!.length || a - b);
  for (let k = 1; k <= n; k++) {
    const mau = Array(n).fill(-1) as number[];
    const thu = (i: number): boolean => {
      if (i === n) return true;
      const v = thuTu[i]!;
      const toiDa = Math.min(k - 1, Math.max(-1, ...mau) + 1); // phá đối xứng: không mở màu mới quá 1
      for (let c = 0; c <= toiDa; c++) {
        if (L[v]!.some((u) => mau[u] === c)) continue;
        mau[v] = c;
        if (thu(i + 1)) return true;
        mau[v] = -1;
      }
      return false;
    };
    if (thu(0)) return { k, mau };
  }
  return { k: n, mau: day(n) };
}

export type KetQuaHaiPhia = { duoc: true; phia: number[] } | { duoc: false; chuTrinhLe: number[] };

/** Kiểm tra hai phía bằng BFS tô hai màu; nếu không được, trả về một chu trình lẻ làm bằng chứng. */
export function laHaiPhia(g: DoThi): KetQuaHaiPhia {
  const n = g.nhan.length;
  const L = danhSachKe({ ...g, coHuong: false });
  const phia = Array(n).fill(-1) as number[];
  const cha = Array(n).fill(-1) as number[];
  for (let s = 0; s < n; s++) {
    if (phia[s] !== -1) continue;
    phia[s] = 0;
    const q = [s];
    while (q.length) {
      const u = q.shift()!;
      for (const v of L[u]!) {
        if (phia[v] === -1) {
          phia[v] = 1 - phia[u]!;
          cha[v] = u;
          q.push(v);
        } else if (phia[v] === phia[u]) {
          // ghép hai đường từ u, v lên tổ tiên chung trên cây BFS
          const len = (x: number) => {
            const p = [x];
            while (cha[p[p.length - 1]!]! >= 0) p.push(cha[p[p.length - 1]!]!);
            return p;
          };
          const pu = len(u);
          const pv = len(v);
          const tv = new Set(pv);
          const chung = pu.find((x) => tv.has(x))!;
          const a = pu.slice(0, pu.indexOf(chung) + 1);
          const b = pv.slice(0, pv.indexOf(chung)).reverse();
          return { duoc: false, chuTrinhLe: [...a, ...b] };
        }
      }
    }
  }
  return { duoc: true, phia };
}

export function coTamGiac(g: DoThi): boolean {
  const A = maTranKe({ ...g, coHuong: false });
  const n = g.nhan.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) if (A[i]![j]) for (let k = j + 1; k < n; k++) if (A[i]![k] && A[j]![k]) return true;
  return false;
}

/** Điều kiện cần của đơn đồ thị phẳng liên thông (n ≥ 3): m ≤ 3n − 6, và m ≤ 2n − 4 nếu không có tam giác. */
export function batDangThucPhang(g: DoThi): { n: number; m: number; gioiHan: number; khongTamGiac: boolean; viPham: boolean } {
  const n = g.nhan.length;
  const m = g.canh.length;
  const khongTamGiac = !coTamGiac(g);
  const gioiHan = khongTamGiac ? 2 * n - 4 : 3 * n - 6;
  return { n, m, gioiHan, khongTamGiac, viPham: n >= 3 && m > gioiHan };
}
