/**
 * Lôgic mệnh đề: phân tích công thức, tính giá trị, lập bảng chân lí, phân loại và so sánh.
 *
 * Cú pháp (một chữ cái thường là một biến mệnh đề; 0, 1 là hằng):
 *   phủ định  ¬p  ~p  !p
 *   hội       p ∧ q   p & q   p ^ q   p.q   pq  (viết liền theo quy ước giáo trình)
 *   tuyển     p ∨ q   p | q   p + q
 *   kéo theo  p → q   p ⇒ q   p -> q   p => q   (kết hợp phải)
 *   tương đương p ↔ q  p ⇔ q  p <-> q  p <=> q
 * Thứ tự ưu tiên: ¬ > ∧ > ∨ > ⇒ > ⇔.
 */

export type Formula =
  | { t: 'var'; name: string }
  | { t: 'const'; value: boolean }
  | { t: 'not'; a: Formula }
  | { t: 'and' | 'or' | 'imp' | 'iff'; a: Formula; b: Formula };

export type Env = Record<string, boolean>;

export class LogicError extends Error {
  constructor(
    message: string,
    public pos: number,
  ) {
    super(message);
    this.name = 'LogicError';
  }
}

type Tok = { k: 'var' | 'const' | 'not' | 'and' | 'or' | 'imp' | 'iff' | '(' | ')' | 'end'; v?: string; pos: number };

const MULTI: [string, Tok['k']][] = [
  ['<->', 'iff'],
  ['<=>', 'iff'],
  ['->', 'imp'],
  ['=>', 'imp'],
];
const SINGLE: Record<string, Tok['k']> = {
  '¬': 'not',
  '~': 'not',
  '!': 'not',
  '∧': 'and',
  '&': 'and',
  '^': 'and',
  '.': 'and',
  '*': 'and',
  '∨': 'or',
  '|': 'or',
  '+': 'or',
  '→': 'imp',
  '⇒': 'imp',
  '↔': 'iff',
  '⇔': 'iff',
  '(': '(',
  ')': ')',
};

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  outer: while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    for (const [s, k] of MULTI)
      if (src.startsWith(s, i)) {
        out.push({ k, pos: i });
        i += s.length;
        continue outer;
      }
    if (/[a-z]/.test(c)) out.push({ k: 'var', v: c, pos: i });
    else if (c === '0' || c === '1') out.push({ k: 'const', v: c, pos: i });
    else if (SINGLE[c]) out.push({ k: SINGLE[c], pos: i });
    else throw new LogicError(`Ký tự không hợp lệ “${c}” ở vị trí ${i + 1}`, i);
    i++;
  }
  out.push({ k: 'end', pos: src.length });
  return out;
}

export function parseFormula(src: string): Formula {
  const toks = tokenize(src);
  if (toks.length === 1) throw new LogicError('Công thức trống', 0);
  let i = 0;
  const peek = () => toks[i];
  const next = () => toks[i++];

  const iff = (): Formula => {
    let a = imp();
    while (peek().k === 'iff') {
      next();
      a = { t: 'iff', a, b: imp() };
    }
    return a;
  };
  const imp = (): Formula => {
    const a = or();
    if (peek().k === 'imp') {
      next();
      return { t: 'imp', a, b: imp() };
    }
    return a;
  };
  const or = (): Formula => {
    let a = and();
    while (peek().k === 'or') {
      next();
      a = { t: 'or', a, b: and() };
    }
    return a;
  };
  const startsOperand = (k: Tok['k']) => k === 'var' || k === 'const' || k === '(' || k === 'not';
  const and = (): Formula => {
    let a = unary();
    for (;;) {
      if (peek().k === 'and') next();
      else if (!startsOperand(peek().k)) break;
      a = { t: 'and', a, b: unary() };
    }
    return a;
  };
  const unary = (): Formula => {
    if (peek().k === 'not') {
      next();
      return { t: 'not', a: unary() };
    }
    return atom();
  };
  const atom = (): Formula => {
    const tk = next();
    if (tk.k === 'var') return { t: 'var', name: tk.v! };
    if (tk.k === 'const') return { t: 'const', value: tk.v === '1' };
    if (tk.k === '(') {
      const f = iff();
      if (peek().k !== ')') throw new LogicError(`Thiếu dấu đóng ngoặc “)” ở vị trí ${peek().pos + 1}`, peek().pos);
      next();
      return f;
    }
    if (tk.k === ')') throw new LogicError(`Dư dấu đóng ngoặc ở vị trí ${tk.pos + 1}`, tk.pos);
    if (tk.k === 'end') throw new LogicError('Công thức chưa kết thúc: thiếu một mệnh đề ở cuối', tk.pos);
    throw new LogicError(`Thiếu một mệnh đề trước phép toán ở vị trí ${tk.pos + 1}`, tk.pos);
  };

  const f = iff();
  const tk = peek();
  if (tk.k === ')') throw new LogicError(`Dư dấu đóng ngoặc ở vị trí ${tk.pos + 1}`, tk.pos);
  if (tk.k !== 'end') throw new LogicError(`Không đọc được phần còn lại từ vị trí ${tk.pos + 1}`, tk.pos);
  return f;
}

export function variables(f: Formula): string[] {
  const s = new Set<string>();
  const walk = (g: Formula) => {
    if (g.t === 'var') s.add(g.name);
    else if (g.t === 'not') walk(g.a);
    else if (g.t !== 'const') {
      walk(g.a);
      walk(g.b);
    }
  };
  walk(f);
  return [...s].sort();
}

export function evaluate(f: Formula, env: Env): boolean {
  switch (f.t) {
    case 'var':
      return !!env[f.name];
    case 'const':
      return f.value;
    case 'not':
      return !evaluate(f.a, env);
    case 'and':
      return evaluate(f.a, env) && evaluate(f.b, env);
    case 'or':
      return evaluate(f.a, env) || evaluate(f.b, env);
    case 'imp':
      return !evaluate(f.a, env) || evaluate(f.b, env);
    case 'iff':
      return evaluate(f.a, env) === evaluate(f.b, env);
  }
}

const PREC = { iff: 1, imp: 2, or: 3, and: 4, not: 5, var: 6, const: 6 } as const;
const TEX_OP = { and: '\\wedge', or: '\\vee', imp: '\\Rightarrow', iff: '\\Leftrightarrow' } as const;

/** LaTeX theo ký hiệu giáo trình: phủ định là gạch trên, ngoặc tối thiểu. */
export function toTex(f: Formula): string {
  switch (f.t) {
    case 'var':
      return f.name;
    case 'const':
      return f.value ? '1' : '0';
    case 'not':
      return `\\overline{${toTex(f.a)}}`;
    default: {
      const p = PREC[f.t];
      const rightAssoc = f.t === 'imp';
      const wrap = (g: Formula, side: 'a' | 'b') => {
        const q = PREC[g.t];
        const need = q < p || (q === p && (side === 'a' ? rightAssoc : !rightAssoc));
        return need ? `(${toTex(g)})` : toTex(g);
      };
      return `${wrap(f.a, 'a')} ${TEX_OP[f.t]} ${wrap(f.b, 'b')}`;
    }
  }
}

/** Các bộ giá trị theo thứ tự giáo trình: 1…1 trước, 0…0 sau. */
export function assignments(vars: string[]): Env[] {
  const n = vars.length;
  const out: Env[] = [];
  for (let m = (1 << n) - 1; m >= 0; m--) {
    const env: Env = {};
    vars.forEach((v, i) => (env[v] = ((m >> (n - 1 - i)) & 1) === 1));
    out.push(env);
  }
  return out;
}

/** Các công thức con không phải biến/hằng, từ trong ra ngoài, không lặp. */
export function subformulas(f: Formula): Formula[] {
  const seen = new Set<string>();
  const out: Formula[] = [];
  const walk = (g: Formula) => {
    if (g.t === 'var' || g.t === 'const') return;
    if (g.t === 'not') walk(g.a);
    else {
      walk(g.a);
      walk(g.b);
    }
    const k = toTex(g);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(g);
    }
  };
  walk(f);
  return out;
}

export type TruthTable = {
  vars: string[];
  columns: { formula: Formula; tex: string }[];
  rows: { env: Env; values: boolean[]; value: boolean }[];
};

export function truthTable(f: Formula): TruthTable {
  const vars = variables(f);
  const subs = subformulas(f);
  const columns = subs.map((formula) => ({ formula, tex: toTex(formula) }));
  const rows = assignments(vars).map((env) => ({
    env,
    values: subs.map((g) => evaluate(g, env)),
    value: evaluate(f, env),
  }));
  return { vars, columns, rows };
}

export type Kind = 'hang-dung' | 'hang-sai' | 'thoa-duoc';

export function classify(f: Formula): Kind {
  const vals = assignments(variables(f)).map((env) => evaluate(f, env));
  if (vals.every(Boolean)) return 'hang-dung';
  if (!vals.some(Boolean)) return 'hang-sai';
  return 'thoa-duoc';
}

export type Comparison = { vars: string[]; rows: { env: Env; a: boolean; b: boolean }[]; equivalent: boolean };

export function compare(a: Formula, b: Formula): Comparison {
  const vars = [...new Set([...variables(a), ...variables(b)])].sort();
  const rows = assignments(vars).map((env) => ({ env, a: evaluate(a, env), b: evaluate(b, env) }));
  return { vars, rows, equivalent: rows.every((r) => r.a === r.b) };
}
