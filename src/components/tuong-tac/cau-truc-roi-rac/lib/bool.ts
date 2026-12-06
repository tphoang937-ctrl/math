/**
 * Đại số Boole (chương "Đại số Boole" của Cấu trúc rời rạc): bảng giá trị theo chỉ số từ tối tiểu,
 * bìa Karnaugh (mã Gray), nguyên tố cốt (Quine–McCluskey), nguyên tố cốt yếu, mọi phủ tối tiểu,
 * và mạch logic dựng từ biểu thức (cổng AND/OR/XOR nhiều đầu vào, NOT).
 * Quy ước: với các biến (v0, v1, …, v(n−1)), chỉ số từ tối tiểu lấy v0 làm bit cao nhất.
 * Có test: tests/unit/cau-truc-roi-rac/bool.test.ts.
 */
import { evaluate, parse, type Env, type Expr } from './logic';

const bit = (i: number, n: number, k: number) => (i >> (n - 1 - k)) & 1;

/** Các chỉ số từ tối tiểu mà biểu thức nhận giá trị 1. */
export function bangGiaTri(bieuThuc: string | Expr, bien: string[]): number[] {
  const e = typeof bieuThuc === 'string' ? parse(bieuThuc) : bieuThuc;
  const n = bien.length;
  const out: number[] = [];
  for (let i = 0; i < 2 ** n; i++) {
    const env: Env = {};
    bien.forEach((b, k) => (env[b] = bit(i, n, k) === 1));
    if (evaluate(e, env)) out.push(i);
  }
  return out;
}

/** Mã Gray k bit: dãy 2^k số, hai số liên tiếp (kể cả đầu – cuối) khác nhau đúng một bit. */
export function maGray(k: number): number[] {
  return Array.from({ length: 2 ** k }, (_, i) => i ^ (i >> 1));
}

/** Số bit dùng cho hàng và cột của bìa Karnaugh n biến (n = 2, 3, 4). */
export function kichThuocBia(n: number) {
  const bitHang = Math.floor(n / 2);
  return { bitHang, bitCot: n - bitHang };
}

/** Từ tối tiểu ở ô (hàng r, cột c) của bìa Karnaugh n biến: biến đầu ở hàng, biến sau ở cột. */
export function oKarnaugh(n: number, r: number, c: number): number {
  const { bitHang, bitCot } = kichThuocBia(n);
  return (maGray(bitHang)[r]! << bitCot) | maGray(bitCot)[c]!;
}

/** Hạng tử tích: mask có bit 1 ở các biến xuất hiện, gia_tri cho biết biến đó xuất hiện dạng thường (1) hay bù (0). */
export interface HangTu {
  mask: number;
  gia_tri: number;
}

export function oCua(h: HangTu, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 2 ** n; i++) if ((i & h.mask) === h.gia_tri) out.push(i);
  return out;
}

const soChu = (h: HangTu) => {
  let c = 0;
  for (let m = h.mask; m; m >>= 1) c += m & 1;
  return c;
};

/** Mọi nguyên tố cốt (prime implicant) của hàm có các từ tối tiểu cho trước (thêm các ô không quan tâm). */
export function nguyenToCot(minterms: number[], n: number, khongQuanTam: number[] = []): HangTu[] {
  const full = 2 ** n - 1;
  const on = new Set([...minterms, ...khongQuanTam]);
  if (on.size === 0) return [];
  // Ghép dần theo Quine–McCluskey: mỗi vòng ghép hai hạng tử cùng mask, khác đúng một bit.
  let tang = new Map<string, HangTu>();
  for (const m of on) tang.set(`${full}:${m}`, { mask: full, gia_tri: m });
  const nguyenTo: HangTu[] = [];
  while (tang.size) {
    const ds = [...tang.values()];
    const daGhep = new Set<string>();
    const ke = new Map<string, HangTu>();
    for (let i = 0; i < ds.length; i++)
      for (let j = i + 1; j < ds.length; j++) {
        const a = ds[i]!;
        const b = ds[j]!;
        if (a.mask !== b.mask) continue;
        const d = a.gia_tri ^ b.gia_tri;
        if (d === 0 || (d & (d - 1)) !== 0) continue;
        const h = { mask: a.mask & ~d, gia_tri: a.gia_tri & ~d };
        ke.set(`${h.mask}:${h.gia_tri}`, h);
        daGhep.add(`${a.mask}:${a.gia_tri}`).add(`${b.mask}:${b.gia_tri}`);
      }
    for (const h of ds) if (!daGhep.has(`${h.mask}:${h.gia_tri}`)) nguyenTo.push(h);
    tang = ke;
  }
  // Nguyên tố cốt chỉ gồm ô không quan tâm thì không cần cho phủ nhưng vẫn là nguyên tố cốt; giữ nếu phủ ít nhất một ô 1.
  const mt = new Set(minterms);
  return nguyenTo.filter((h) => oCua(h, n).some((i) => mt.has(i))).sort((a, b) => soChu(a) - soChu(b) || b.mask - a.mask || a.gia_tri - b.gia_tri);
}

/** Nguyên tố cốt yếu: nguyên tố cốt duy nhất phủ một từ tối tiểu nào đó. */
export function cotYeu(minterms: number[], primes: HangTu[], n: number): HangTu[] {
  const phu = primes.map((p) => new Set(oCua(p, n)));
  return primes.filter((_, i) => minterms.some((m) => phu[i]!.has(m) && phu.every((s, j) => j === i || !s.has(m))));
}

/** Mọi phủ tối tiểu: ít hạng tử nhất, trong đó ít chữ (literal) nhất. Phủ rỗng ứng với hàm hằng 0. */
export function phuToiThieu(minterms: number[], n: number, khongQuanTam: number[] = []): HangTu[][] {
  if (minterms.length === 0) return [[]];
  const P = nguyenToCot(minterms, n, khongQuanTam);
  const phu = P.map((p) => new Set(oCua(p, n)));
  const ketQua = new Map<string, number[]>();
  const tim = (gioiHan: number, chon: number[], conLai: number[]) => {
    if (conLai.length === 0) {
      const key = [...chon].sort((a, b) => a - b).join(',');
      if (!ketQua.has(key)) ketQua.set(key, [...chon].sort((a, b) => a - b));
      return;
    }
    if (chon.length === gioiHan) return;
    // tách theo ô ít lựa chọn nhất
    let o = conLai[0]!;
    let it = Infinity;
    for (const m of conLai) {
      const c = phu.filter((s) => s.has(m)).length;
      if (c < it) {
        it = c;
        o = m;
      }
    }
    phu.forEach((s, i) => {
      if (s.has(o)) tim(gioiHan, [...chon, i], conLai.filter((m) => !s.has(m)));
    });
  };
  for (let k = 1; k <= P.length && ketQua.size === 0; k++) tim(k, [], [...minterms]);
  const ds = [...ketQua.values()];
  const chu = (c: number[]) => c.reduce((s, i) => s + soChu(P[i]!), 0);
  const it = Math.min(...ds.map(chu));
  return ds.filter((c) => chu(c) === it).map((c) => c.map((i) => P[i]!));
}

export function vietHangTu(h: HangTu, bien: string[], kieu: 'boole' | 'latex' = 'boole'): string {
  const n = bien.length;
  const chu = bien.flatMap((b, k) => {
    if (!((h.mask >> (n - 1 - k)) & 1)) return [];
    const thuong = (h.gia_tri >> (n - 1 - k)) & 1;
    return [thuong ? b : kieu === 'latex' ? `\\overline{${b}}` : `${b}'`];
  });
  return chu.length ? chu.join('') : '1';
}

export function vietTong(hs: HangTu[], bien: string[], kieu: 'boole' | 'latex' = 'boole'): string {
  return hs.length ? hs.map((h) => vietHangTu(h, bien, kieu)).join(' + ') : '0';
}

// ---------------------------------------------------------------- mạch logic

export type LoaiNut = 'vao' | 'hang' | 'not' | 'and' | 'or' | 'xor';
export interface NutMach {
  id: number;
  loai: LoaiNut;
  /** tên biến (nút vào) hoặc giá trị hằng */
  ten?: string;
  vao: number[];
  /** độ sâu tính từ đầu ra (đầu ra = 0) */
  sau: number;
}
export interface Mach {
  nut: NutMach[];
  ra: number;
}

/** Dựng mạch dạng cây từ biểu thức; phép AND/OR/XOR lồng cùng loại gộp thành một cổng nhiều đầu vào. */
export function dungMach(e: Expr): Mach {
  const nut: NutMach[] = [];
  const dung = (x: Expr, sau: number): number => {
    const id = nut.length;
    if (x.k === 'var') {
      nut.push({ id, loai: 'vao', ten: x.name, vao: [], sau });
      return id;
    }
    if (x.k === 'const') {
      nut.push({ id, loai: 'hang', ten: x.v ? '1' : '0', vao: [], sau });
      return id;
    }
    if (x.k === 'not') {
      nut.push({ id, loai: 'not', vao: [], sau });
      nut[id]!.vao = [dung(x.a, sau + 1)];
      return id;
    }
    if (x.k === 'imp' || x.k === 'iff') throw new Error('Mạch chỉ dùng AND, OR, XOR, NOT.');
    const k = x.k;
    const con: Expr[] = [];
    const gom = (y: Expr): void => {
      if (y.k === k) {
        gom(y.a);
        gom(y.b);
      } else con.push(y);
    };
    gom(x);
    nut.push({ id, loai: k, vao: [], sau });
    nut[id]!.vao = con.map((c) => dung(c, sau + 1));
    return id;
  };
  const ra = dung(e, 0);
  return { nut, ra };
}

/** Giá trị trên dây ra của mọi nút. */
export function tinhMach(m: Mach, env: Env): boolean[] {
  const gt: boolean[] = [];
  const tinh = (id: number): boolean => {
    const n = m.nut[id]!;
    const v = n.vao.map(tinh);
    let r: boolean;
    if (n.loai === 'vao') r = !!env[n.ten!];
    else if (n.loai === 'hang') r = n.ten === '1';
    else if (n.loai === 'not') r = !v[0];
    else if (n.loai === 'and') r = v.every(Boolean);
    else if (n.loai === 'or') r = v.some(Boolean);
    else r = v.filter(Boolean).length % 2 === 1;
    gt[id] = r;
    return r;
  };
  tinh(m.ra);
  return gt;
}

/** Số cổng của mạch (NOT tính mỗi cổng; AND/OR/XOR nhiều đầu vào tính một cổng). */
export function demCong(e: Expr): number {
  return dungMach(e).nut.filter((n) => n.loai !== 'vao' && n.loai !== 'hang').length;
}
