/**
 * Quan hệ hai ngôi trên tập hữu hạn: bốn tính chất (kèm phần tử vi phạm), lớp tương đương,
 * quan hệ thứ tự: cạnh của biểu đồ Hasse, tầng, phần tử lớn nhất / nhỏ nhất / tối đại / tối tiểu,
 * chặn trên, chặn dưới, cận trên đúng, cận dưới đúng.
 * Test: tests/unit/co-so-toan/quan-he.test.ts.
 */
import { compile } from '../../../../lib/expr';
import { expandMod } from './luong-tu';

/** Ma trận quan hệ: M[i][j] = true khi phần tử thứ i có quan hệ với phần tử thứ j. */
export type MaTran = boolean[][];
export type KetQua = { ok: boolean; vd?: number[] };

export function tuQuyTac(X: number[], r: (a: number, b: number) => boolean): MaTran {
  return X.map((a) => X.map((b) => r(a, b)));
}

export function kiemTra(M: MaTran): { phanXa: KetQua; doiXung: KetQua; phanXung: KetQua; bacCau: KetQua } {
  const n = M.length;
  const I = [...Array(n).keys()];
  const tim = <T extends number[]>(cands: T[], sai: (t: T) => boolean): KetQua => {
    const v = cands.find(sai);
    return v ? { ok: false, vd: v } : { ok: true };
  };
  const cap = I.flatMap((i) => I.map((j) => [i, j] as [number, number]));
  const ba = I.flatMap((i) => cap.map(([j, k]) => [i, j, k] as [number, number, number]));
  return {
    phanXa: tim(I.map((i) => [i] as [number]), ([i]) => !M[i]![i]),
    doiXung: tim(cap, ([i, j]) => M[i]![j]! && !M[j]![i]),
    phanXung: tim(cap, ([i, j]) => i !== j && M[i]![j]! && M[j]![i]!),
    bacCau: tim(ba, ([i, j, k]) => M[i]![j]! && M[j]![k]! && !M[i]![k]),
  };
}

/** Quy tắc tự nhập theo a, b, ví dụ "mod(a - b, 3) == 0", "a^2 == b^2", "a <= b". */
export function compileQuanHe(src: string): (a: number, b: number) => boolean {
  const f = compile(expandMod(src), ['a', 'b']);
  f({ a: 0, b: 0 });
  return (a, b) => {
    const v = f({ a, b });
    return Number.isFinite(v) && v !== 0;
  };
}

const mod = (a: number, m: number) => ((a % m) + m) % m;

export interface QuyTac {
  id: string;
  nhan: string;
  tex: string;
  test: (a: number, b: number, m: number) => boolean;
}

export const QUY_TAC: QuyTac[] = [
  { id: 'dong-du', nhan: 'a ≡ b (mod m)', tex: 'a \\equiv b \\pmod m', test: (a, b, m) => mod(a - b, m) === 0 },
  { id: 'binh-phuong', nhan: 'a² = b²', tex: 'a^2 = b^2', test: (a, b) => a * a === b * b },
  { id: 'tan-cung', nhan: 'a, b cùng chữ số tận cùng', tex: '|a|, |b| \\text{ cùng chữ số tận cùng}', test: (a, b) => Math.abs(a) % 10 === Math.abs(b) % 10 },
  { id: 'cung-dau', nhan: 'a, b cùng dấu (âm, 0, dương)', tex: '\\operatorname{sign} a = \\operatorname{sign} b', test: (a, b) => Math.sign(a) === Math.sign(b) },
  { id: 'nho-hon-bang', nhan: 'a ≤ b', tex: 'a \\le b', test: (a, b) => a <= b },
  { id: 'nho-hon', nhan: 'a < b', tex: 'a < b', test: (a, b) => a < b },
  { id: 'chia-het', nhan: 'a là ước của b', tex: 'a \\mid b', test: (a, b) => (a === 0 ? b === 0 : b % a === 0) },
  { id: 'hieu-nho', nhan: '|a − b| ≤ 1', tex: '|a - b| \\le 1', test: (a, b) => Math.abs(a - b) <= 1 },
];

/** Các lớp tương đương (giả thiết r là quan hệ tương đương), xếp theo phần tử xuất hiện đầu tiên. */
export function lopTuongDuong(X: number[], r: (a: number, b: number) => boolean): number[][] {
  const lop: number[][] = [];
  for (const x of X) {
    const L = lop.find((l) => r(l[0]!, x));
    if (L) L.push(x);
    else lop.push([x]);
  }
  return lop;
}

// ---------------------------------------------------------------- tập sắp thứ tự

/** Tập sắp thứ tự hữu hạn: nhãn các phần tử và quan hệ le(i, j) ⇔ phần tử i ≤ phần tử j. */
export interface Poset {
  nhan: string[];
  le: (i: number, j: number) => boolean;
}

export function uoc(n: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
}

export function posetChiaHet(ds: number[]): Poset {
  return { nhan: ds.map(String), le: (i, j) => ds[j]! % ds[i]! === 0 };
}
export const posetUoc = (n: number) => posetChiaHet(uoc(n));

/** P(X) với quan hệ bao hàm; phần tử xếp theo số phần tử, rồi theo thứ tự từ điển. */
export function posetTapCon(X: string[]): Poset {
  const n = X.length;
  const masks = [...Array(2 ** n).keys()].sort((p, q) => dem(p) - dem(q) || q - p);
  const ten = (m: number) => {
    const S = X.filter((_, i) => (m >> (n - 1 - i)) & 1);
    return S.length ? `{${S.join(', ')}}` : '∅';
  };
  return { nhan: masks.map(ten), le: (i, j) => (masks[i]! & ~masks[j]!) === 0 };
}
function dem(m: number) {
  let c = 0;
  for (; m; m &= m - 1) c++;
  return c;
}

const nho = (P: Poset, i: number, j: number) => i !== j && P.le(i, j);

/** Cạnh của biểu đồ Hasse: (i, j) với i < j và không có k nào ở giữa. */
export function phuTrum(P: Poset): [number, number][] {
  const I = [...P.nhan.keys()];
  return I.flatMap((i) => I.filter((j) => nho(P, i, j) && !I.some((k) => nho(P, i, k) && nho(P, k, j))).map((j) => [i, j] as [number, number]));
}

/** Tầng của mỗi phần tử: độ dài xích dài nhất đi xuống tới một phần tử tối tiểu. */
export function tang(P: Poset): number[] {
  const I = [...P.nhan.keys()];
  const t: number[] = Array(I.length).fill(-1);
  const tinh = (i: number): number => {
    if (t[i]! >= 0) return t[i]!;
    const duoi = I.filter((k) => nho(P, k, i));
    t[i] = duoi.length ? 1 + Math.max(...duoi.map(tinh)) : 0;
    return t[i]!;
  };
  I.forEach(tinh);
  return t;
}

export interface DacBiet {
  lonNhat?: number;
  nhoNhat?: number;
  toiDai: number[];
  toiTieu: number[];
  chanTren: number[];
  chanDuoi: number[];
  sup?: number;
  inf?: number;
}

/** Phần tử đặc biệt của tập con A (chỉ số) trong tập sắp thứ tự P. */
export function dacBiet(P: Poset, A: number[]): DacBiet {
  const I = [...P.nhan.keys()];
  const chanTren = I.filter((b) => A.every((a) => P.le(a, b)));
  const chanDuoi = I.filter((b) => A.every((a) => P.le(b, a)));
  const nhoNhatCua = (S: number[]) => S.find((s) => S.every((x) => P.le(s, x)));
  const lonNhatCua = (S: number[]) => S.find((s) => S.every((x) => P.le(x, s)));
  return {
    lonNhat: lonNhatCua(A),
    nhoNhat: nhoNhatCua(A),
    toiDai: A.filter((a) => !A.some((x) => nho(P, a, x))),
    toiTieu: A.filter((a) => !A.some((x) => nho(P, x, a))),
    chanTren,
    chanDuoi,
    sup: nhoNhatCua(chanTren),
    inf: lonNhatCua(chanDuoi),
  };
}
