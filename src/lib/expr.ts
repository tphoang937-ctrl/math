/**
 * Bộ phân tích biểu thức toán nhỏ, an toàn (không dùng eval).
 *
 * Dùng để viết hàm số dưới dạng chuỗi trong MDX, ví dụ
 *   <FunctionPlot exprs={["sin(x)/x"]} />
 * vì props của thành phần tương tác phải tuần tự hoá được (không truyền hàm JS).
 *
 * Cú pháp hỗ trợ:
 *   số: 2, 0.5, 1e-3        hằng: pi, e
 *   + - * / ^ (luỹ thừa, kết hợp phải), dấu trừ một ngôi
 *   so sánh: < <= > >= == !=   logic: && ||   điều kiện: cond ? a : b
 *   hàm: sin cos tan cot asin acos atan sinh cosh tanh exp ln log log2 sqrt cbrt
 *        abs sign floor ceil round min max pow
 *   biến: những tên được khai báo khi biên dịch (mặc định chỉ có x)
 *
 * Không hỗ trợ nhân ngầm định: viết 2*x, không viết 2x.
 * Giá trị true/false của so sánh là 1/0.
 */

export type Scope = Record<string, number>;
export type CompiledExpr = (scope?: Scope) => number;

type Node =
  | { t: 'num'; v: number }
  | { t: 'var'; name: string }
  | { t: 'un'; op: '-' | '+'; a: Node }
  | { t: 'bin'; op: string; a: Node; b: Node }
  | { t: 'tern'; c: Node; a: Node; b: Node }
  | { t: 'call'; fn: string; args: Node[] };

const FUNCS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  cot: (x) => 1 / Math.tan(x),
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  sign: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
};

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

export class ExprError extends Error {
  constructor(
    message: string,
    public readonly pos: number,
  ) {
    super(message);
    this.name = 'ExprError';
  }
}

type Tok = { k: 'num' | 'id' | 'op' | 'end'; v: string; pos: number };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const two = ['<=', '>=', '==', '!=', '&&', '||'];
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
      if (!m) throw new ExprError(`Số không hợp lệ tại vị trí ${i}`, i);
      out.push({ k: 'num', v: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z_0-9]*/.exec(src.slice(i))!;
      out.push({ k: 'id', v: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    const pair = src.slice(i, i + 2);
    if (two.includes(pair)) {
      out.push({ k: 'op', v: pair, pos: i });
      i += 2;
      continue;
    }
    if ('+-*/^(),?:<>'.includes(c)) {
      out.push({ k: 'op', v: c, pos: i });
      i++;
      continue;
    }
    throw new ExprError(`Ký tự không hợp lệ "${c}" tại vị trí ${i}`, i);
  }
  out.push({ k: 'end', v: '', pos: src.length });
  return out;
}

function parse(src: string): Node {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p]!;
  const isOp = (v: string) => peek().k === 'op' && peek().v === v;
  const expect = (v: string) => {
    if (!isOp(v)) throw new ExprError(`Thiếu "${v}" tại vị trí ${peek().pos}`, peek().pos);
    p++;
  };

  function expr(): Node {
    const c = or();
    if (isOp('?')) {
      p++;
      const a = expr();
      expect(':');
      const b = expr();
      return { t: 'tern', c, a, b };
    }
    return c;
  }
  function binLevel(next: () => Node, ops: string[]): () => Node {
    return () => {
      let a = next();
      while (peek().k === 'op' && ops.includes(peek().v)) {
        const op = toks[p++]!.v;
        a = { t: 'bin', op, a, b: next() };
      }
      return a;
    };
  }
  function unary(): Node {
    if (isOp('-') || isOp('+')) {
      const op = toks[p++]!.v as '-' | '+';
      return { t: 'un', op, a: unary() };
    }
    return pow();
  }
  function pow(): Node {
    const base = atom();
    if (isOp('^')) {
      p++;
      return { t: 'bin', op: '^', a: base, b: unary() };
    }
    return base;
  }
  function atom(): Node {
    const tk = peek();
    if (tk.k === 'num') {
      p++;
      return { t: 'num', v: Number(tk.v) };
    }
    if (tk.k === 'id') {
      p++;
      if (isOp('(')) {
        if (!(tk.v in FUNCS)) throw new ExprError(`Hàm không hỗ trợ "${tk.v}"`, tk.pos);
        p++;
        const args: Node[] = [];
        if (!isOp(')')) {
          args.push(expr());
          while (isOp(',')) {
            p++;
            args.push(expr());
          }
        }
        expect(')');
        return { t: 'call', fn: tk.v, args };
      }
      return { t: 'var', name: tk.v };
    }
    if (isOp('(')) {
      p++;
      const e = expr();
      expect(')');
      return e;
    }
    throw new ExprError(
      tk.k === 'end' ? 'Biểu thức kết thúc đột ngột' : `Không mong đợi "${tk.v}" tại vị trí ${tk.pos}`,
      tk.pos,
    );
  }

  const mul = binLevel(unary, ['*', '/']);
  const add = binLevel(mul, ['+', '-']);
  const cmp = binLevel(add, ['<', '<=', '>', '>=', '==', '!=']);
  const and = binLevel(cmp, ['&&']);
  const or = binLevel(and, ['||']);

  const root = expr();
  if (peek().k !== 'end') {
    throw new ExprError(`Thừa "${peek().v}" tại vị trí ${peek().pos} (nhân phải viết dấu *)`, peek().pos);
  }
  return root;
}

function checkVars(n: Node, allowed: Set<string>): void {
  switch (n.t) {
    case 'var':
      if (!allowed.has(n.name) && !(n.name in CONSTS)) {
        throw new ExprError(`Biến chưa khai báo "${n.name}"`, 0);
      }
      return;
    case 'un':
      return checkVars(n.a, allowed);
    case 'bin':
      checkVars(n.a, allowed);
      return checkVars(n.b, allowed);
    case 'tern':
      checkVars(n.c, allowed);
      checkVars(n.a, allowed);
      return checkVars(n.b, allowed);
    case 'call':
      n.args.forEach((a) => checkVars(a, allowed));
      return;
    default:
      return;
  }
}

function evaluate(n: Node, s: Scope): number {
  switch (n.t) {
    case 'num':
      return n.v;
    case 'var':
      return n.name in s ? s[n.name]! : CONSTS[n.name]!;
    case 'un':
      return n.op === '-' ? -evaluate(n.a, s) : evaluate(n.a, s);
    case 'tern':
      return evaluate(n.c, s) !== 0 ? evaluate(n.a, s) : evaluate(n.b, s);
    case 'call':
      return FUNCS[n.fn]!(...n.args.map((a) => evaluate(a, s)));
    case 'bin': {
      const a = evaluate(n.a, s);
      const b = evaluate(n.b, s);
      switch (n.op) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return a / b;
        case '^':
          return Math.pow(a, b);
        case '<':
          return +(a < b);
        case '<=':
          return +(a <= b);
        case '>':
          return +(a > b);
        case '>=':
          return +(a >= b);
        case '==':
          return +(a === b);
        case '!=':
          return +(a !== b);
        case '&&':
          return +(a !== 0 && b !== 0);
        case '||':
          return +(a !== 0 || b !== 0);
      }
      return NaN;
    }
  }
}

/**
 * Biên dịch chuỗi biểu thức thành hàm. Ném ExprError nếu sai cú pháp
 * hoặc dùng biến không có trong `vars`.
 */
export function compile(src: string, vars: string[] = ['x']): CompiledExpr {
  const ast = parse(src);
  checkVars(ast, new Set(vars));
  return (scope: Scope = {}) => evaluate(ast, scope);
}

/** Tiện ích: hàm một biến f(x) (các tham số khác lấy từ `params`). */
export function compileFn(src: string, variable = 'x', params: Scope = {}): (x: number) => number {
  const f = compile(src, [variable, ...Object.keys(params)]);
  return (x: number) => f({ ...params, [variable]: x });
}

/**
 * Đọc đáp số người học gõ vào: chấp nhận "1/2", "0,5", "sqrt(2)", "pi/4"...
 * Trả về NaN nếu không đọc được.
 */
export function parseAnswer(input: string): number {
  let s = input.trim();
  if (!s) return NaN;
  // Dấu phẩy thập phân kiểu Việt Nam khi không nằm trong lời gọi hàm nhiều đối số
  if (!s.includes('(')) s = s.replace(/,/g, '.');
  s = s.replace(/π/g, 'pi').replace(/√\s*([0-9.]+)/g, 'sqrt($1)');
  try {
    return compile(s, [])();
  } catch {
    return NaN;
  }
}

/** So sánh đáp số với dung sai tương đối/tuyệt đối. */
export function answersMatch(given: number, expected: number, tol = 1e-6): boolean {
  if (!Number.isFinite(given) || !Number.isFinite(expected)) return false;
  return Math.abs(given - expected) <= tol * Math.max(1, Math.abs(expected));
}
