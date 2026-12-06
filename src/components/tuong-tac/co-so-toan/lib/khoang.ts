/**
 * Tập con của ℝ viết bằng hợp các khoảng: giải bất phương trình bậc nhất, bậc hai, |ax + b| so với hằng;
 * đọc tập viết bằng khoảng; hợp, giao, hiệu, phần bù; viết lại dạng chữ và TeX.
 * Test: tests/unit/co-so-toan/khoang.test.ts.
 *
 * Biểu diễn: danh sách khoảng rời nhau, tăng dần, đã gộp. Đầu mút mang nhãn chính xác (√2, (1 + √3)/2…)
 * để ghi đúng kết quả; phép toán chỉ so sánh giá trị số.
 */
import { compile } from '../../../../lib/expr';

export interface Moc {
  v: number;
  chu: string;
  tex: string;
}
export interface Khoang {
  a: Moc;
  b: Moc;
  dongA: boolean;
  dongB: boolean;
}
export type TapSo = Khoang[];

const EPS = 1e-9;
const gan = (x: number, y: number) => x === y || (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) <= EPS * (1 + Math.abs(x) + Math.abs(y)));
export const AM_VC: Moc = { v: -Infinity, chu: '−∞', tex: '-\\infty' };
export const DUONG_VC: Moc = { v: Infinity, chu: '+∞', tex: '+\\infty' };

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

function phanSo(x: number): [number, number] | null {
  for (let q = 1; q <= 12; q++) {
    const p = Math.round(x * q);
    if (gan(p / q, x)) return [p, q];
  }
  return null;
}

function texSo(x: number): string {
  if (!Number.isFinite(x)) return x > 0 ? '+\\infty' : '-\\infty';
  const ps = phanSo(x);
  if (ps) {
    const [p, q] = ps;
    if (q === 1) return String(p);
    return `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`;
  }
  const k = Math.round(x * x);
  if (k > 1 && gan(x * x, k)) return `${x < 0 ? '-' : ''}\\sqrt{${k}}`;
  return `${Math.round(x * 1000) / 1000}`.replace('.', '{,}');
}

/** Viết một số: nguyên, phân số mẫu ≤ 12, √k, hoặc thập phân xấp xỉ (dấu phẩy). */
export function vietSo(x: number): string {
  if (!Number.isFinite(x)) return x > 0 ? '+∞' : '−∞';
  const tru = (s: string) => s.replace('-', '−');
  const ps = phanSo(x);
  if (ps) {
    const [p, q] = ps;
    return tru(q === 1 ? String(p) : `${p}/${q}`);
  }
  const k = Math.round(x * x);
  if (k > 1 && gan(x * x, k)) return `${x < 0 ? '−' : ''}√${k}`;
  return '≈' + tru(String(Math.round(x * 1000) / 1000)).replace('.', ',');
}

export const moc = (v: number): Moc => ({ v, chu: vietSo(v), tex: texSo(v) });

// ---------------------------------------------------------------- dựng tập từ các mốc

/**
 * Dựng tập từ các mốc (tăng dần, không trùng): `tai(i)` cho biết mốc i có thuộc tập không,
 * `giua(x)` cho biết một điểm x nằm trong khoảng giữa hai mốc liên tiếp (hoặc ngoài cùng) có thuộc không.
 */
function dung(mocs: Moc[], tai: (i: number) => boolean, giua: (x: number) => boolean): TapSo {
  const n = mocs.length;
  const diemGiua = (j: number) => {
    if (n === 0) return 0;
    if (j === 0) return mocs[0]!.v - 1;
    if (j === n) return mocs[n - 1]!.v + 1;
    return (mocs[j - 1]!.v + mocs[j]!.v) / 2;
  };
  const out: TapSo = [];
  let mo: { a: Moc; dongA: boolean } | null = null;
  for (let j = 0; j <= n; j++) {
    // khoảng mở thứ j (giữa mốc j-1 và mốc j)
    if (giua(diemGiua(j))) {
      if (!mo) mo = j === 0 ? { a: AM_VC, dongA: false } : { a: mocs[j - 1]!, dongA: false };
    } else if (mo) {
      out.push({ a: mo.a, b: mocs[j - 1]!, dongA: mo.dongA, dongB: true });
      mo = null;
    }
    if (j === n) break;
    // mốc j
    if (tai(j)) {
      if (!mo) mo = { a: mocs[j]!, dongA: true };
    } else if (mo) {
      out.push({ a: mo.a, b: mocs[j]!, dongA: mo.dongA, dongB: false });
      mo = null;
    }
  }
  if (mo) out.push({ a: mo.a, b: DUONG_VC, dongA: mo.dongA, dongB: false });
  return out;
}

function cacMoc(...taps: TapSo[]): Moc[] {
  const all: Moc[] = [];
  for (const S of taps)
    for (const k of S) {
      if (Number.isFinite(k.a.v)) all.push(k.a);
      if (Number.isFinite(k.b.v)) all.push(k.b);
    }
  all.sort((p, q) => p.v - q.v);
  return all.filter((m, i) => i === 0 || !gan(m.v, all[i - 1]!.v));
}

export function thuoc(S: TapSo, x: number): boolean {
  return S.some((k) => (k.dongA ? x >= k.a.v || gan(x, k.a.v) : x > k.a.v && !gan(x, k.a.v)) && (k.dongB ? x <= k.b.v || gan(x, k.b.v) : x < k.b.v && !gan(x, k.b.v)));
}

function ket(op: (a: boolean, b: boolean) => boolean, A: TapSo, B: TapSo): TapSo {
  const m = cacMoc(A, B);
  return dung(
    m,
    (i) => op(thuoc(A, m[i]!.v), thuoc(B, m[i]!.v)),
    (x) => op(thuoc(A, x), thuoc(B, x)),
  );
}

export const hop = (A: TapSo, B: TapSo) => ket((a, b) => a || b, A, B);
export const giao = (A: TapSo, B: TapSo) => ket((a, b) => a && b, A, B);
export const hieu = (A: TapSo, B: TapSo) => ket((a, b) => a && !b, A, B);
export const bu = (A: TapSo) => ket((a) => !a, A, []);
export const R: TapSo = [{ a: AM_VC, b: DUONG_VC, dongA: false, dongB: false }];

// ---------------------------------------------------------------- viết

function vietKhoang(k: Khoang, tex: boolean): string {
  const A = tex ? k.a.tex : k.a.chu;
  const B = tex ? k.b.tex : k.b.chu;
  if (k.a.v === k.b.v) return tex ? `\\{${A}\\}` : `{${A}}`;
  if (k.a.v === -Infinity && k.b.v === Infinity) return tex ? '\\mathbb R' : 'ℝ';
  const l = k.dongA ? '[' : '(';
  const r = k.dongB ? ']' : ')';
  return tex ? `\\left${l}${A}, ${B}\\right${r}` : `${l}${A}, ${B}${r}`;
}

export function vietTap(S: TapSo): string {
  return S.length ? S.map((k) => vietKhoang(k, false)).join(' ∪ ') : '∅';
}
export function texTap(S: TapSo): string {
  return S.length ? S.map((k) => vietKhoang(k, true)).join(' \\cup ') : '\\varnothing';
}

// ---------------------------------------------------------------- bất phương trình

type Dau = '<' | '<=' | '>' | '>=' | '=' | '!=';
const SO_SANH: Record<Dau, (g: number) => boolean> = {
  '<': (g) => g < 0,
  '<=': (g) => g <= 0,
  '>': (g) => g > 0,
  '>=': (g) => g >= 0,
  '=': (g) => g === 0,
  '!=': (g) => g !== 0,
};

function chuanHoa(src: string): string {
  return src
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/−/g, '-')
    .replace(/·|×/g, '*')
    .replace(/²/g, '^2');
}

function tachDau(src: string): { trai: string; dau: Dau; phai: string } {
  const m = /(<=|>=|!=|==|<|>|=)/.exec(src);
  if (!m) throw new Error('Thiếu dấu so sánh (<, ≤, >, ≥).');
  const trai = src.slice(0, m.index);
  const phai = src.slice(m.index + m[0].length);
  if (/(<=|>=|!=|==|<|>|=)/.test(phai)) throw new Error('Chỉ dùng một dấu so sánh.');
  const dau = (m[0] === '==' ? '=' : m[0]) as Dau;
  return { trai, dau, phai };
}

/** Hệ số [a, b, c] nếu g là đa thức bậc ≤ 2, ngược lại null. */
function heSo(g: (x: number) => number): [number, number, number] | null {
  const c = g(0);
  const g1 = g(1);
  const gm1 = g(-1);
  const a = (g1 + gm1) / 2 - c;
  const b = (g1 - gm1) / 2;
  for (const x of [2, -3, 0.5, 7, -11]) {
    const y = g(x);
    if (!Number.isFinite(y) || Math.abs(y - (a * x * x + b * x + c)) > 1e-7 * (1 + Math.abs(y))) return null;
  }
  const r = (t: number) => (gan(t, Math.round(t)) ? Math.round(t) : t);
  return [r(a), r(b), r(c)];
}

/** Nghiệm của ax² + bx + c = 0 (a ≠ 0) kèm nhãn chính xác khi các hệ số hữu tỉ. */
function nghiemBacHai(a: number, b: number, c: number): Moc[] {
  const D = b * b - 4 * a * c;
  if (D < -EPS) return [];
  if (Math.abs(D) <= EPS) return [moc(-b / (2 * a))];
  const x1 = (-b - Math.sqrt(D)) / (2 * a);
  const x2 = (-b + Math.sqrt(D)) / (2 * a);
  const [lo, hi] = x1 < x2 ? [x1, x2] : [x2, x1];
  // tìm hệ số nguyên tương ứng
  let s = 0;
  for (let t = 1; t <= 12 && !s; t++) if ([a, b, c].every((h) => gan(h * t, Math.round(h * t)))) s = t;
  if (!s) return [moc(lo), moc(hi)];
  let A = Math.round(a * s);
  let B = Math.round(b * s);
  const C = Math.round(c * s);
  const DD = B * B - 4 * A * C;
  let k = 1;
  let m = DD;
  for (let f = 2; f * f <= m; f++)
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  if (m === 1) return [moc(lo), moc(hi)];
  if (A < 0) {
    A = -A;
    B = -B;
  }
  const g = gcd(gcd(B, k), 2 * A);
  const p = -B / g;
  const kk = k / g;
  const q = (2 * A) / g;
  const can = (tex: boolean) => `${kk === 1 ? '' : kk}${tex ? `\\sqrt{${m}}` : `√${m}`}`;
  const nhan = (dau: 1 | -1, tex: boolean): string => {
    const tu = p === 0 ? `${dau < 0 ? '-' : ''}${can(tex)}` : `${p} ${dau < 0 ? '-' : '+'} ${can(tex)}`;
    if (q === 1) return tu;
    if (tex) return tu.startsWith('-') && p === 0 ? `-\\frac{${tu.slice(1)}}{${q}}` : `\\frac{${tu}}{${q}}`;
    return p === 0 ? `${tu}/${q}` : `(${tu})/${q}`;
  };
  const tru = (s2: string) => s2.replace(/-/g, '−');
  return [
    { v: lo, chu: tru(nhan(-1, false)), tex: nhan(-1, true) },
    { v: hi, chu: tru(nhan(1, false)), tex: nhan(1, true) },
  ];
}

function hamSo(src: string): (x: number) => number {
  const f = compile(src.replace(/\|([^|]+)\|/g, 'abs($1)'));
  return (x) => f({ x });
}

/** Giải bất phương trình một ẩn x; trả về tập nghiệm trong ℝ. */
export function giaiBpt(src0: string): TapSo {
  const src = chuanHoa(src0).trim();
  const { trai, dau, phai } = tachDau(src);
  const test = SO_SANH[dau];
  const L = hamSo(trai);
  const P = hamSo(phai);
  const g = (x: number) => L(x) - P(x);

  // |u| so với hằng, u bậc nhất
  const tri = /^\s*(?:\|([^|]+)\||abs\((.+)\))\s*$/.exec(chuanHoa(trai));
  const hs = heSo(g);
  if (!hs && tri) {
    const u = hamSo(tri[1] ?? tri[2]!);
    const hu = heSo(u);
    const r = heSo(P);
    if (!hu || hu[0] !== 0 || !r || r[0] !== 0 || r[1] !== 0) throw new Error('Trị tuyệt đối: chỉ hỗ trợ |ax + b| so với một hằng số.');
    const [, p, q] = hu;
    const rr = r[2];
    if (p === 0) return test(Math.abs(q) - rr) ? R : [];
    const pts = [moc(-q / p)];
    if (rr > 0) pts.push(moc((rr - q) / p), moc((-rr - q) / p));
    pts.sort((x, y) => x.v - y.v);
    const gt = (x: number) => Math.abs(p * x + q) - rr;
    return dung(
      pts,
      (i) => {
        const x = pts[i]!.v;
        const val = gan(Math.abs(p * x + q), rr) ? 0 : gt(x);
        return test(val);
      },
      (x) => test(gt(x)),
    );
  }
  if (!hs) throw new Error('Chỉ hỗ trợ bất phương trình bậc nhất, bậc hai, hoặc |ax + b| so với hằng số.');
  const [a, b, c] = hs;
  const da = (x: number) => a * x * x + b * x + c;
  let roots: Moc[];
  if (a !== 0) roots = nghiemBacHai(a, b, c);
  else if (b !== 0) roots = [moc(-c / b)];
  else return test(c) ? R : [];
  return dung(
    roots,
    () => test(0),
    (x) => test(da(x)),
  );
}

// ---------------------------------------------------------------- đọc khoảng

function docMoc(s: string): Moc {
  const t = s.trim().replace(/\s+/g, '');
  if (/^[-−](inf|∞|infinity)$/i.test(t)) return AM_VC;
  if (/^\+?(inf|∞|infinity)$/i.test(t)) return DUONG_VC;
  const v = compile(chuanHoa(t).replace(/√(\d+)/g, 'sqrt($1)'), [])({});
  if (!Number.isFinite(v)) throw new Error(`Không đọc được đầu mút "${s.trim()}".`);
  return moc(v);
}

/** Đọc tập viết bằng khoảng: "[−3, 0] ∪ (2, +∞)", "(1; 5)", "{3}", "∅", "R". Dấu ∪ có thể gõ u hoặc U. */
export function docKhoang(src: string): TapSo {
  const t = src.trim();
  if (/^(∅|rỗng|\{\s*\})$/i.test(t)) return [];
  let S: TapSo = [];
  for (const phan0 of t.split(/∪|\s[uU]\s/)) {
    const phan = phan0.trim();
    if (/^(R|ℝ)$/.test(phan)) {
      S = hop(S, R);
      continue;
    }
    const diem = /^\{(.+)\}$/.exec(phan);
    if (diem) {
      for (const x of diem[1]!.split(/[;,]/)) {
        const m = docMoc(x);
        S = hop(S, [{ a: m, b: m, dongA: true, dongB: true }]);
      }
      continue;
    }
    const k = /^([[(])\s*([^,;]+)[,;]\s*([^\])]+)([\])])$/.exec(phan);
    if (!k) throw new Error(`Không đọc được "${phan}". Ví dụ: [−3, 0] ∪ (2, +∞).`);
    const a = docMoc(k[2]!);
    const b = docMoc(k[3]!);
    const dongA = k[1] === '[' && Number.isFinite(a.v);
    const dongB = k[4] === ']' && Number.isFinite(b.v);
    if (a.v > b.v || (a.v === b.v && !(dongA && dongB))) continue;
    S = hop(S, [{ a, b, dongA, dongB }]);
  }
  return S;
}

/** Nhận bất phương trình theo x, hoặc tập viết bằng khoảng. */
export function docTap(src: string): TapSo {
  return /x/.test(src) ? giaiBpt(src) : docKhoang(src);
}
