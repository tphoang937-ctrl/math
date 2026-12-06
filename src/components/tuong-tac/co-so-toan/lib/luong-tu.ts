/**
 * Hàm mệnh đề trên một miền hữu hạn các số nguyên: miền đúng, lượng từ ∀ / ∃,
 * lượng từ lồng nhau với hai biến.
 */
import { compile } from '../../../../lib/expr';

export type Pred1 = (x: number) => boolean;
export type Pred2 = (x: number, y: number) => boolean;
export type Quant = 'forall' | 'exists';
export type QuantResult = { value: boolean; at?: number };

export function range(a: number, b: number): number[] {
  const out: number[] = [];
  for (let x = a; x <= b; x++) out.push(x);
  return out;
}

export const truthSet = (p: Pred1, D: number[]) => D.filter((x) => p(x));

/** ∀x ∈ D: p(x). Sai thì kèm phản ví dụ đầu tiên. */
export function forall(p: Pred1, D: number[]): QuantResult {
  const bad = D.find((x) => !p(x));
  return bad === undefined ? { value: true } : { value: false, at: bad };
}

/** ∃x ∈ D: p(x). Đúng thì kèm nhân chứng đầu tiên. */
export function exists(p: Pred1, D: number[]): QuantResult {
  const good = D.find((x) => p(x));
  return good === undefined ? { value: false } : { value: true, at: good };
}

export const quantify = (q: Quant, p: Pred1, D: number[]) => (q === 'forall' ? forall(p, D) : exists(p, D));

export type NestedResult = QuantResult & { rows: ({ x: number } & QuantResult)[] };

/** q1 x ∈ Dx, q2 y ∈ Dy: P(x, y). Mỗi hàng là giá trị của mệnh đề bên trong với x cố định. */
export function nested(P: Pred2, Dx: number[], Dy: number[], q1: Quant, q2: Quant): NestedResult {
  const rows = Dx.map((x) => ({ x, ...quantify(q2, (y) => P(x, y), Dy) }));
  const outer = quantify(q1, (x) => rows.find((r) => r.x === x)!.value, Dx);
  return { ...outer, rows };
}

const isPrime = (n: number) => {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const mod = (a: number, m: number) => ((a % m) + m) % m;

export type Preset1 = { id: string; tex: string; test: Pred1 };
export type Preset2 = { id: string; tex: string; test: Pred2 };

export const MENH_DE_MOT_BIEN: Preset1[] = [
  { id: 'binh-phuong-nho', tex: 'x^2 < 5', test: (x) => x * x < 5 },
  { id: 'chan', tex: 'x \\text{ chẵn}', test: (x) => mod(x, 2) === 0 },
  { id: 'chia-het-3', tex: '3 \\mid x', test: (x) => mod(x, 3) === 0 },
  { id: 'nguyen-to', tex: 'x \\text{ là số nguyên tố}', test: isPrime },
  { id: 'bac-hai', tex: 'x^2 - 3x + 2 \\le 0', test: (x) => x * x - 3 * x + 2 <= 0 },
  { id: 'binh-phuong-khong-am', tex: 'x^2 \\ge 0', test: (x) => x * x >= 0 },
  { id: 'gia-tri-tuyet-doi', tex: '|x - 1| < 3', test: (x) => Math.abs(x - 1) < 3 },
  { id: 'euler', tex: 'x^2 + x + 41 \\text{ là số nguyên tố}', test: (x) => isPrime(x * x + x + 41) },
];

export const MENH_DE_HAI_BIEN: Preset2[] = [
  { id: 'tong-bang-0', tex: 'x + y = 0', test: (x, y) => x + y === 0 },
  { id: 'nho-hon', tex: 'x < y', test: (x, y) => x < y },
  { id: 'nho-hon-bang', tex: 'x \\le y', test: (x, y) => x <= y },
  { id: 'binh-phuong', tex: 'y^2 = x', test: (x, y) => y * y === x },
  { id: 'tich-bang-0', tex: 'xy = 0', test: (x, y) => x * y === 0 },
];

/** Viết lại mod(a, b) thành a - b*floor(a/b) để dùng bộ phân tích biểu thức chung. */
export function expandMod(src: string): string {
  const i = src.indexOf('mod(');
  if (i < 0) return src;
  let depth = 0;
  let comma = -1;
  let j = i + 4;
  for (; j < src.length; j++) {
    const c = src[j];
    if (c === '(') depth++;
    else if (c === ')') {
      if (depth === 0) break;
      depth--;
    } else if (c === ',' && depth === 0) comma = j;
  }
  if (j >= src.length || comma < 0) throw new Error('mod cần hai đối số: mod(a, m)');
  const a = expandMod(src.slice(i + 4, comma));
  const m = expandMod(src.slice(comma + 1, j));
  return src.slice(0, i) + `((${a}) - (${m})*floor((${a})/(${m})))` + expandMod(src.slice(j + 1));
}

/** Hàm mệnh đề tự nhập theo biến x, ví dụ "x^2 - 3*x + 2 == 0", "mod(x, 4) == 1 && x > 0". */
export function compilePredicate(src: string): Pred1 {
  const f = compile(expandMod(src), ['x']);
  f({ x: 0 });
  return (x) => {
    const v = f({ x });
    return Number.isFinite(v) && v !== 0;
  };
}
