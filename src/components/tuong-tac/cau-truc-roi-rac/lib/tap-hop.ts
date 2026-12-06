/**
 * Biểu thức tập hợp trên các tập A, B, C (và ∅, U), tính theo vùng của biểu đồ Venn.
 * Vùng k của n tập: bit cao nhất ứng với A (với 3 tập: k = 4a + 2b + c).
 * Có test: tests/unit/cau-truc-roi-rac/tap-hop.test.ts.
 */

export type TapExpr =
  | { k: 'tap'; ten: 'A' | 'B' | 'C' }
  | { k: 'rong' }
  | { k: 'vu-tru' }
  | { k: 'bu'; a: TapExpr }
  | { k: 'hop' | 'giao' | 'hieu' | 'doi-xung'; a: TapExpr; b: TapExpr };

type Tok = { t: 'tap'; ten: 'A' | 'B' | 'C' } | { t: 'rong' | 'vu-tru' | 'bu-truoc' | 'bu-sau' | 'lp' | 'rp' | 'hop' | 'giao' | 'hieu' | 'doi-xung' };

const KY_HIEU: [string, Tok['t']][] = [
  ['∪', 'hop'],
  ['∩', 'giao'],
  ['\\', 'hieu'],
  ['∖', 'hieu'],
  ['-', 'hieu'],
  ['Δ', 'doi-xung'],
  ['△', 'doi-xung'],
  ['⊕', 'doi-xung'],
  ['∅', 'rong'],
  ['¬', 'bu-truoc'],
  ['~', 'bu-truoc'],
  ["'", 'bu-sau'],
  ['’', 'bu-sau'],
  ['ᶜ', 'bu-sau'],
  ['(', 'lp'],
  [')', 'rp'],
];

function tach(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const k = KY_HIEU.find(([s]) => src.startsWith(s, i));
    if (k) {
      out.push({ t: k[1] } as Tok);
      i += k[0].length;
      continue;
    }
    if (c === 'A' || c === 'B' || c === 'C') out.push({ t: 'tap', ten: c });
    else if (c === 'U') out.push({ t: 'vu-tru' });
    else if (c === 'u') out.push({ t: 'hop' });
    else if (c === 'n') out.push({ t: 'giao' });
    else throw new Error(`Không hiểu ký hiệu "${c}" ở vị trí ${i + 1} (chỉ dùng các tập A, B, C, ∅, U).`);
    i++;
  }
  return out;
}

export function parseTapHop(src: string): TapExpr {
  const toks = tach(src);
  let p = 0;
  const peek = () => toks[p];
  // hop, hieu, doi-xung: cùng mức, trái sang phải; giao cao hơn; bù cao nhất
  const muc1 = (): TapExpr => {
    let a = muc2();
    for (let t = peek(); t && (t.t === 'hop' || t.t === 'hieu' || t.t === 'doi-xung'); t = peek()) {
      p++;
      a = { k: t.t, a, b: muc2() };
    }
    return a;
  };
  const muc2 = (): TapExpr => {
    let a = muc3();
    while (peek()?.t === 'giao') {
      p++;
      a = { k: 'giao', a, b: muc3() };
    }
    return a;
  };
  const muc3 = (): TapExpr => {
    const t = peek();
    if (!t) throw new Error('Biểu thức kết thúc giữa chừng.');
    let e: TapExpr;
    if (t.t === 'bu-truoc') {
      p++;
      e = { k: 'bu', a: muc3() };
    } else if (t.t === 'lp') {
      p++;
      e = muc1();
      if (peek()?.t !== 'rp') throw new Error('Thiếu dấu ")".');
      p++;
    } else if (t.t === 'tap') {
      p++;
      e = { k: 'tap', ten: t.ten };
    } else if (t.t === 'rong') {
      p++;
      e = { k: 'rong' };
    } else if (t.t === 'vu-tru') {
      p++;
      e = { k: 'vu-tru' };
    } else throw new Error('Thiếu tập hợp ở giữa biểu thức.');
    while (peek()?.t === 'bu-sau') {
      p++;
      e = { k: 'bu', a: e };
    }
    return e;
  };
  if (toks.length === 0) throw new Error('Biểu thức trống.');
  const e = muc1();
  if (p < toks.length) throw new Error('Thừa ký hiệu ở cuối biểu thức.');
  return e;
}

const TEN = ['A', 'B', 'C'] as const;

function thuoc(e: TapExpr, k: number, n: number): boolean {
  switch (e.k) {
    case 'tap': {
      const i = TEN.indexOf(e.ten);
      if (i >= n) return false;
      return ((k >> (n - 1 - i)) & 1) === 1;
    }
    case 'rong':
      return false;
    case 'vu-tru':
      return true;
    case 'bu':
      return !thuoc(e.a, k, n);
    case 'hop':
      return thuoc(e.a, k, n) || thuoc(e.b, k, n);
    case 'giao':
      return thuoc(e.a, k, n) && thuoc(e.b, k, n);
    case 'hieu':
      return thuoc(e.a, k, n) && !thuoc(e.b, k, n);
    case 'doi-xung':
      return thuoc(e.a, k, n) !== thuoc(e.b, k, n);
  }
}

/** Mảng true/false theo từng vùng 0..2^n − 1. */
export function bangPhan(e: TapExpr, n = 3): boolean[] {
  return [...Array(2 ** n).keys()].map((k) => thuoc(e, k, n));
}

/** Danh sách các vùng thuộc biểu thức. */
export function mien(e: TapExpr, n = 3): number[] {
  return bangPhan(e, n).flatMap((b, k) => (b ? [k] : []));
}

/** Mô tả một vùng, ví dụ "A ∩ B' ∩ C". */
export function tenMien(k: number, n = 3): string {
  return TEN.slice(0, n)
    .map((t, i) => (((k >> (n - 1 - i)) & 1) === 1 ? t : `${t}'`))
    .join(' ∩ ');
}

export function demTapCon(n: number): number {
  return 2 ** n;
}
