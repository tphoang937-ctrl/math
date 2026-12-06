/**
 * Logic mệnh đề cho các minh hoạ môn Cấu trúc rời rạc:
 * phân tích biểu thức (ký hiệu logic hoặc Boole), tính giá trị, bảng chân trị,
 * tương đương logic, kiểm tra suy luận, dạng tuyển/hội chính tắc, in lại biểu thức.
 * Hàm thuần, không phụ thuộc giao diện (có test: tests/unit/cau-truc-roi-rac/logic.test.ts).
 */

export type BinOp = 'and' | 'or' | 'xor' | 'imp' | 'iff';
export type Expr =
  | { k: 'var'; name: string }
  | { k: 'const'; v: boolean }
  | { k: 'not'; a: Expr }
  | { k: BinOp; a: Expr; b: Expr };
export type Env = Record<string, boolean>;

export class ParseError extends Error {
  constructor(
    message: string,
    public pos: number,
  ) {
    super(message);
    this.name = 'ParseError';
  }
}

// ---------------------------------------------------------------- tách từ

type Tok =
  | { t: 'var'; name: string; pos: number }
  | { t: 'const'; v: boolean; pos: number }
  | { t: 'not' | 'post' | 'lp' | 'rp' | BinOp; pos: number; text: string };

const SYMBOLS: [string, Tok['t']][] = [
  ['<->', 'iff'],
  ['<=>', 'iff'],
  ['->', 'imp'],
  ['=>', 'imp'],
  ['↔', 'iff'],
  ['⇔', 'iff'],
  ['⟺', 'iff'],
  ['→', 'imp'],
  ['⇒', 'imp'],
  ['⟹', 'imp'],
  ['∧', 'and'],
  ['&', 'and'],
  ['·', 'and'],
  ['⋅', 'and'],
  ['*', 'and'],
  ['.', 'and'],
  ['∨', 'or'],
  ['|', 'or'],
  ['+', 'or'],
  ['⊕', 'xor'],
  ['^', 'xor'],
  ['¬', 'not'],
  ['!', 'not'],
  ['~', 'not'],
  ["'", 'post'],
  ['’', 'post'],
  ['′', 'post'],
  ['(', 'lp'],
  [')', 'rp'],
];
const WORDS: Record<string, Tok['t']> = { and: 'and', or: 'or', not: 'not', xor: 'xor' };
const SUB = '₀₁₂₃₄₅₆₇₈₉';

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const sym = SYMBOLS.find(([s]) => src.startsWith(s, i));
    if (sym) {
      out.push({ t: sym[1], pos: i, text: sym[0] } as Tok);
      i += sym[0].length;
      continue;
    }
    if (c === '0' || c === '1' || c === '⊤' || c === '⊥') {
      out.push({ t: 'const', v: c === '1' || c === '⊤', pos: i });
      i++;
      continue;
    }
    if (/[A-Za-z]/.test(c)) {
      const word = /^[A-Za-z]+/.exec(src.slice(i))![0];
      const w = word.toLowerCase();
      if (WORDS[w] && word === w) {
        out.push({ t: WORDS[w], pos: i, text: word } as Tok);
        i += word.length;
        continue;
      }
      // biến: một chữ cái, theo sau có thể là chữ số (x1, x12) hoặc chỉ số dưới (x₁)
      let j = i + 1;
      while (j < src.length && (/[0-9]/.test(src[j]!) || SUB.includes(src[j]!))) j++;
      const raw = src.slice(i, j);
      const name = raw.replace(/[₀-₉]/g, (d) => String(SUB.indexOf(d)));
      out.push({ t: 'var', name, pos: i });
      i = j;
      continue;
    }
    throw new ParseError(`Không hiểu ký hiệu "${c}" ở vị trí ${i + 1}.`, i);
  }
  return out;
}

// ---------------------------------------------------------------- phân tích cú pháp

export function parse(src: string): Expr {
  const toks = tokenize(src);
  if (toks.length === 0) throw new ParseError('Biểu thức trống.', 0);
  let i = 0;
  const peek = () => toks[i];
  const endPos = src.length;

  const startsOperand = (t: Tok | undefined) => !!t && (t.t === 'var' || t.t === 'const' || t.t === 'lp' || t.t === 'not');

  function atom(): Expr {
    const t = peek();
    if (!t) throw new ParseError(`Biểu thức thiếu toán hạng ở cuối (vị trí ${endPos + 1}).`, endPos);
    if (t.t === 'var') {
      i++;
      return { k: 'var', name: t.name };
    }
    if (t.t === 'const') {
      i++;
      return { k: 'const', v: t.v };
    }
    if (t.t === 'lp') {
      i++;
      const e = iff();
      const r = peek();
      if (!r || r.t !== 'rp') throw new ParseError(`Thiếu dấu ngoặc đóng ")" cho ngoặc mở ở vị trí ${t.pos + 1}.`, t.pos);
      i++;
      return e;
    }
    if (t.t === 'rp') throw new ParseError(`Dấu ngoặc ")" ở vị trí ${t.pos + 1} không đúng chỗ hoặc thiếu toán hạng trước nó.`, t.pos);
    throw new ParseError(`Biểu thức thiếu toán hạng ở vị trí ${t.pos + 1} (trước "${'text' in t ? t.text : ''}").`, t.pos);
  }
  function postfix(): Expr {
    let e = atom();
    while (peek()?.t === 'post') {
      i++;
      e = { k: 'not', a: e };
    }
    return e;
  }
  function unary(): Expr {
    if (peek()?.t === 'not') {
      i++;
      return { k: 'not', a: unary() };
    }
    return postfix();
  }
  function and(): Expr {
    let e = unary();
    for (;;) {
      const t = peek();
      if (t?.t === 'and') {
        i++;
        e = { k: 'and', a: e, b: unary() };
      } else if (startsOperand(t)) {
        // nhân ngầm kiểu Boole: xy, x(y + z)
        e = { k: 'and', a: e, b: unary() };
      } else return e;
    }
  }
  function or(): Expr {
    let e = and();
    for (;;) {
      const t = peek();
      if (t?.t === 'or' || t?.t === 'xor') {
        i++;
        e = { k: t.t, a: e, b: and() };
      } else return e;
    }
  }
  function imp(): Expr {
    const e = or();
    if (peek()?.t === 'imp') {
      i++;
      return { k: 'imp', a: e, b: imp() };
    }
    return e;
  }
  function iff(): Expr {
    let e = imp();
    while (peek()?.t === 'iff') {
      i++;
      e = { k: 'iff', a: e, b: imp() };
    }
    return e;
  }

  const e = iff();
  const rest = peek();
  if (rest) {
    if (rest.t === 'rp') throw new ParseError(`Dấu ngoặc ")" ở vị trí ${rest.pos + 1} bị thừa.`, rest.pos);
    throw new ParseError(`Không đọc tiếp được từ vị trí ${rest.pos + 1}.`, rest.pos);
  }
  return e;
}

// ---------------------------------------------------------------- tính giá trị

function natCompare(a: string, b: string) {
  return a.localeCompare(b, 'en', { numeric: true });
}

export function variables(e: Expr): string[] {
  const s = new Set<string>();
  const walk = (x: Expr): void => {
    if (x.k === 'var') s.add(x.name);
    else if (x.k === 'not') walk(x.a);
    else if (x.k !== 'const') {
      walk(x.a);
      walk(x.b);
    }
  };
  walk(e);
  return [...s].sort(natCompare);
}

export function evaluate(e: Expr, env: Env): boolean {
  switch (e.k) {
    case 'var': {
      const v = env[e.name];
      if (v === undefined) throw new Error(`Thiếu giá trị của biến ${e.name}.`);
      return v;
    }
    case 'const':
      return e.v;
    case 'not':
      return !evaluate(e.a, env);
    case 'and':
      return evaluate(e.a, env) && evaluate(e.b, env);
    case 'or':
      return evaluate(e.a, env) || evaluate(e.b, env);
    case 'xor':
      return evaluate(e.a, env) !== evaluate(e.b, env);
    case 'imp':
      return !evaluate(e.a, env) || evaluate(e.b, env);
    case 'iff':
      return evaluate(e.a, env) === evaluate(e.b, env);
  }
}

/** Mọi bộ giá trị của các biến. 'giam': bắt đầu từ 11…1 như giáo trình; 'tang': từ 00…0 (thứ tự từ tối tiểu). */
export function assignments(vars: string[], order: 'giam' | 'tang' = 'giam'): Env[] {
  const n = vars.length;
  const out: Env[] = [];
  for (let m = 0; m < 2 ** n; m++) {
    const idx = order === 'tang' ? m : 2 ** n - 1 - m;
    const env: Env = {};
    vars.forEach((v, j) => (env[v] = ((idx >> (n - 1 - j)) & 1) === 1));
    out.push(env);
  }
  return out;
}

export interface TruthRow {
  env: Env;
  values: boolean[];
  result: boolean;
}
export function truthTable(e: Expr, opts: { vars?: string[]; order?: 'giam' | 'tang' } = {}) {
  const vars = opts.vars ?? variables(e);
  const rows: TruthRow[] = assignments(vars, opts.order).map((env) => ({
    env,
    values: vars.map((v) => env[v]!),
    result: evaluate(e, env),
  }));
  return { vars, rows };
}

function key(e: Expr): string {
  return format(e);
}

/** Các biểu thức con (không kể biến, hằng), con trước cha, không lặp: dùng làm cột trung gian của bảng chân trị. */
export function subexpressions(e: Expr): Expr[] {
  const out: Expr[] = [];
  const seen = new Set<string>();
  const walk = (x: Expr): void => {
    if (x.k === 'var' || x.k === 'const') return;
    if (x.k === 'not') walk(x.a);
    else {
      walk(x.a);
      walk(x.b);
    }
    const k = key(x);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(x);
    }
  };
  walk(e);
  return out;
}

export function equivalent(a: Expr, b: Expr): { equal: boolean; counter?: Env } {
  const vars = [...new Set([...variables(a), ...variables(b)])].sort(natCompare);
  for (const env of assignments(vars)) {
    if (evaluate(a, env) !== evaluate(b, env)) return { equal: false, counter: env };
  }
  return { equal: true };
}

export type Loai = 'hang-dung' | 'hang-sai' | 'thoa-duoc';
export function classify(e: Expr): Loai {
  const rs = truthTable(e).rows.map((r) => r.result);
  if (rs.every(Boolean)) return 'hang-dung';
  if (!rs.some(Boolean)) return 'hang-sai';
  return 'thoa-duoc';
}

/** Suy luận hợp lệ ⇔ mọi dòng làm các tiền đề cùng đúng thì kết luận đúng. Trả các dòng phản ví dụ. */
export function checkArgument(premises: Expr[], conclusion: Expr) {
  const vars = [...new Set([...premises.flatMap(variables), ...variables(conclusion)])].sort(natCompare);
  const counterexamples = assignments(vars).filter((env) => premises.every((p) => evaluate(p, env)) && !evaluate(conclusion, env));
  return { valid: counterexamples.length === 0, counterexamples, vars };
}

// ---------------------------------------------------------------- dạng chính tắc

function joinLits(lits: string[], vars: string[], sep: string) {
  const multi = vars.some((v) => v.length > 1);
  return lits.join(sep === '' && multi ? '·' : sep);
}

/** Dạng tuyển chính tắc (tổng các từ tối tiểu). Chỉ số từ tối tiểu: biến đầu là bit cao nhất. */
export function canonicalDNF(e: Expr, vars = variables(e)) {
  const minterms: number[] = [];
  const terms: string[] = [];
  assignments(vars, 'tang').forEach((env, m) => {
    if (evaluate(e, env)) {
      minterms.push(m);
      terms.push(joinLits(vars.map((v) => (env[v] ? v : `${v}'`)), vars, ''));
    }
  });
  return { minterms, terms, text: terms.length ? terms.join(' + ') : '0' };
}

/** Dạng hội chính tắc (tích các từ tối đại). */
export function canonicalCNF(e: Expr, vars = variables(e)) {
  const maxterms: number[] = [];
  const clauses: string[] = [];
  assignments(vars, 'tang').forEach((env, m) => {
    if (!evaluate(e, env)) {
      maxterms.push(m);
      const lits = vars.map((v) => (env[v] ? `${v}'` : v));
      clauses.push(lits.length > 1 ? `(${lits.join(' + ')})` : lits[0]!);
    }
  });
  return { maxterms, clauses, text: clauses.length ? clauses.join('') : '1' };
}

// ---------------------------------------------------------------- in biểu thức

export type Style = 'logic' | 'boole' | 'latex' | 'latex-boole';
const PREC: Record<Expr['k'], number> = { iff: 1, imp: 2, or: 3, xor: 3, and: 4, not: 5, var: 6, const: 6 };
const SYM: Record<Style, Record<BinOp, string>> = {
  logic: { and: ' ∧ ', or: ' ∨ ', xor: ' ⊕ ', imp: ' → ', iff: ' ↔ ' },
  boole: { and: '', or: ' + ', xor: ' ⊕ ', imp: ' → ', iff: ' ↔ ' },
  latex: { and: ' \\land ', or: ' \\lor ', xor: ' \\oplus ', imp: ' \\rightarrow ', iff: ' \\leftrightarrow ' },
  'latex-boole': { and: '', or: ' + ', xor: ' \\oplus ', imp: ' \\rightarrow ', iff: ' \\leftrightarrow ' },
};

export function format(e: Expr, style: Style = 'logic'): string {

  // Ngoặc tối thiểu theo độ ưu tiên; riêng →, ↔ lồng nhau và ∨ trộn ⊕ thì luôn ghi ngoặc cho dễ đọc.
  const child = (c: Expr, parent: Expr['k']): string => {
    const s = go(c);
    const pc = PREC[c.k];
    const pp = PREC[parent];
    const need = pc < pp || (pc === pp && (parent === 'imp' || parent === 'iff' || c.k !== parent));
    return need ? `(${s})` : s;
  };

  const go = (x: Expr): string => {
    switch (x.k) {
      case 'var':
        return x.name;
      case 'const':
        return x.v ? '1' : '0';
      case 'not': {
        const inner = go(x.a);
        const atomic = x.a.k === 'var' || x.a.k === 'const';
        if (style === 'latex-boole') return `\\overline{${inner}}`;
        if (style === 'boole') return atomic || x.a.k === 'not' ? `${inner}'` : `(${inner})'`;
        if (style === 'latex') return atomic || x.a.k === 'not' ? `\\neg ${inner}` : `\\neg (${inner})`;
        return atomic || x.a.k === 'not' ? `¬${inner}` : `¬(${inner})`;
      }
      default: {
        const l = child(x.a, x.k);
        const r = child(x.b, x.k);
        let op = SYM[style][x.k];
        // x1x2 dễ đọc nhầm: chèn dấu nhân khi vế trái kết thúc bằng chữ số
        if (x.k === 'and' && style === 'boole' && /[0-9]$/.test(l) && /^[A-Za-z0-9]/.test(r)) op = '·';
        return `${l}${op}${r}`;
      }
    }
  };
  return go(e);
}
