/** Ma trận các phân số chính xác: phép toán, định thức, hạng, nghịch đảo. */
import { ps, cong, tru, nhan, chia, am, laKhong, bang, toNumber, toTex, KHONG, MOT, type PhanSo } from './phan-so';
import { khuGauss } from './khu-gauss';

export type MaTran = PhanSo[][];

export const tuSo = (a: (number | PhanSo)[][]): MaTran => a.map((h) => h.map((x) => (typeof x === 'number' ? ps(x) : x)));
export const sangSo = (a: MaTran): number[][] => a.map((h) => h.map(toNumber));
export const co = (a: MaTran): [number, number] => [a.length, a[0]?.length ?? 0];
export const saoChep = (a: MaTran): MaTran => a.map((h) => [...h]);

export function donVi(n: number): MaTran {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? MOT : KHONG)));
}

export function bangNhau(a: MaTran, b: MaTran): boolean {
  const [m, n] = co(a);
  const [p, q] = co(b);
  return m === p && n === q && a.every((h, i) => h.every((x, j) => bang(x, b[i]![j]!)));
}

export function congMaTran(a: MaTran, b: MaTran): MaTran {
  const [m, n] = co(a);
  const [p, q] = co(b);
  if (m !== p || n !== q) throw new Error(`Không cộng được: cỡ ${m}×${n} và ${p}×${q} khác nhau`);
  return a.map((h, i) => h.map((x, j) => cong(x, b[i]![j]!)));
}

export const nhanVoiSo = (k: PhanSo, a: MaTran): MaTran => a.map((h) => h.map((x) => nhan(k, x)));

export function nhanMaTran(a: MaTran, b: MaTran): MaTran {
  const [m, n] = co(a);
  const [p, q] = co(b);
  if (n !== p) throw new Error(`Không nhân được: cỡ ${m}×${n} và ${p}×${q} (số cột của ma trận trái phải bằng số hàng của ma trận phải)`);
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: q }, (_, j) => {
      let s = KHONG;
      for (let k = 0; k < n; k++) s = cong(s, nhan(a[i]![k]!, b[k]![j]!));
      return s;
    }),
  );
}

export function chuyenVi(a: MaTran): MaTran {
  const [m, n] = co(a);
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => a[i]![j]!));
}

/** Định thức bằng khử Gauss (đổi chỗ hàng thì đổi dấu). */
export function dinhThuc(a: MaTran): PhanSo {
  const [m, n] = co(a);
  if (m !== n) throw new Error(`Định thức chỉ định nghĩa cho ma trận vuông (đang là ${m}×${n})`);
  const b = saoChep(a);
  let d = MOT;
  for (let c = 0; c < n; c++) {
    let p = c;
    while (p < n && laKhong(b[p]![c]!)) p++;
    if (p === n) return KHONG;
    if (p !== c) {
      [b[p], b[c]] = [b[c]!, b[p]!];
      d = am(d);
    }
    const truc = b[c]![c]!;
    d = nhan(d, truc);
    for (let i = c + 1; i < n; i++) {
      const k = chia(b[i]![c]!, truc);
      if (laKhong(k)) continue;
      b[i] = b[i]!.map((x, j) => tru(x, nhan(k, b[c]![j]!)));
    }
  }
  return d;
}

export const hang = (a: MaTran): number => khuGauss(a).cotTruc.length;

/** Nghịch đảo bằng Gauss–Jordan trên [A | I]; null nếu suy biến. */
export function nghichDao(a: MaTran): MaTran | null {
  const [m, n] = co(a);
  if (m !== n) throw new Error(`Chỉ ma trận vuông mới có thể khả nghịch (đang là ${m}×${n})`);
  const I = donVi(n);
  const r = khuGauss(
    a.map((h, i) => [...h, ...I[i]!]),
    { rutGon: true, soCotTruc: n },
  );
  if (r.cotTruc.length < n) return null;
  return r.ketQua.map((h) => h.slice(n));
}

export function toTexMaTran(a: MaTran, moi?: string): string {
  const env = moi ?? 'pmatrix';
  return `\\begin{${env}} ${a.map((h) => h.map(toTex).join(' & ')).join(' \\\\ ')} \\end{${env}}`;
}
