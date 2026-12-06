import { describe, expect, it } from 'vitest';
import {
  parse,
  variables,
  evaluate,
  truthTable,
  subexpressions,
  format,
  equivalent,
  classify,
  checkArgument,
  canonicalDNF,
  canonicalCNF,
  ParseError,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/logic';

const ev = (src: string, env: Record<string, boolean>) => evaluate(parse(src), env);

describe('parse: cú pháp logic', () => {
  it('đọc các ký hiệu Unicode và ASCII của cùng một phép toán', () => {
    for (const s of ['p ∧ q', 'p & q', 'p and q', 'p · q', 'p*q']) expect(format(parse(s))).toBe('p ∧ q');
    for (const s of ['p ∨ q', 'p | q', 'p or q', 'p + q']) expect(format(parse(s))).toBe('p ∨ q');
    for (const s of ['p → q', 'p -> q', 'p => q', 'p ⇒ q', 'p ⟹ q']) expect(format(parse(s))).toBe('p → q');
    for (const s of ['p ↔ q', 'p <-> q', 'p <=> q', 'p ⇔ q']) expect(format(parse(s))).toBe('p ↔ q');
    for (const s of ['¬p', '!p', '~p', 'not p', "p'"]) expect(format(parse(s))).toBe('¬p');
    for (const s of ['p ⊕ q', 'p xor q', 'p ^ q']) expect(format(parse(s))).toBe('p ⊕ q');
  });

  it('độ ưu tiên: ¬ > ∧ > ∨, ⊕ > → > ↔', () => {
    expect(format(parse('p ∨ q ∧ r'))).toBe('p ∨ q ∧ r');
    expect(ev('p ∨ q ∧ r', { p: true, q: false, r: false })).toBe(true);
    expect(ev('¬p ∧ q', { p: false, q: true })).toBe(true);
    expect(ev('p → q ↔ ¬q → ¬p', { p: true, q: false })).toBe(true);
    // a ∨ b → c nghĩa là (a ∨ b) → c
    expect(ev('a ∨ b → c', { a: false, b: true, c: false })).toBe(false);
  });

  it('kéo theo kết hợp phải: p → q → r = p → (q → r)', () => {
    expect(format(parse('p → q → r'))).toBe('p → (q → r)');
    expect(ev('p → q → r', { p: false, q: true, r: false })).toBe(true);
  });

  it('phép nhân ngầm kiểu Boole: xy, x(y+z), xy\'z', () => {
    expect(format(parse('xy'), 'boole')).toBe('xy');
    expect(ev("xy'z", { x: true, y: false, z: true })).toBe(true);
    expect(ev("xy'z", { x: true, y: true, z: true })).toBe(false);
    expect(ev('x(y+z)', { x: true, y: false, z: true })).toBe(true);
    expect(variables(parse('x1 x2 + x3'))).toEqual(['x1', 'x2', 'x3']);
  });

  it('phần bù viết sau: (x+y)\' = ¬(x ∨ y)', () => {
    expect(format(parse("(x+y)'"))).toBe('¬(x ∨ y)');
  });

  it('hằng 0, 1, ⊤, ⊥', () => {
    expect(ev('p ∨ 1', { p: false })).toBe(true);
    expect(ev('p ∧ ⊥', { p: true })).toBe(false);
  });

  it('báo lỗi tiếng Việt kèm vị trí', () => {
    expect(() => parse('(p ∧ q')).toThrow(ParseError);
    expect(() => parse('(p ∧ q')).toThrow(/ngoặc/);
    expect(() => parse('p ∧')).toThrow(/thiếu/);
    expect(() => parse('p $ q')).toThrow(/ký hiệu/);
    expect(() => parse('')).toThrow(/trống/);
    try {
      parse('p ∧ ∧ q');
    } catch (e) {
      expect((e as ParseError).pos).toBe(4);
    }
  });
});

describe('variables, evaluate', () => {
  it('biến xếp theo thứ tự chữ cái, mỗi biến một lần', () => {
    expect(variables(parse('r ∨ (q → p) ∧ r'))).toEqual(['p', 'q', 'r']);
  });
  it('bảng giá trị của kéo theo chỉ sai khi 1 → 0', () => {
    const t = truthTable(parse('p → q'));
    expect(t.rows.map((r) => [r.values.map(Number).join(''), Number(r.result)])).toEqual([
      ['11', 1],
      ['10', 0],
      ['01', 1],
      ['00', 1],
    ]);
  });
  it('thứ tự dòng tăng dần (000 → 111) khi yêu cầu', () => {
    const t = truthTable(parse('x ∧ y'), { order: 'tang' });
    expect(t.rows.map((r) => r.values.map(Number).join(''))).toEqual(['00', '01', '10', '11']);
  });
  it('báo lỗi khi thiếu giá trị biến', () => {
    expect(() => evaluate(parse('p ∧ q'), { p: true })).toThrow(/q/);
  });
});

describe('subexpressions', () => {
  it('trả các biểu thức con theo thứ tự tính (con trước cha), không lặp, không gồm biến', () => {
    const subs = subexpressions(parse('(p ∧ q) ∨ ¬(p ∧ q)')).map((e) => format(e));
    expect(subs).toEqual(['p ∧ q', '¬(p ∧ q)', 'p ∧ q ∨ ¬(p ∧ q)']);
  });
});

describe('equivalent, classify', () => {
  it('De Morgan và kéo theo ≡ tuyển', () => {
    expect(equivalent(parse('¬(p ∧ q)'), parse('¬p ∨ ¬q')).equal).toBe(true);
    expect(equivalent(parse('p → q'), parse('¬p ∨ q')).equal).toBe(true);
    expect(equivalent(parse('p → q'), parse('¬q → ¬p')).equal).toBe(true);
  });
  it('mệnh đề đảo không tương đương: trả phản ví dụ', () => {
    const r = equivalent(parse('p → q'), parse('q → p'));
    expect(r.equal).toBe(false);
    expect(r.counter).toEqual({ p: true, q: false });
  });
  it('so sánh biểu thức có tập biến khác nhau (biến thừa)', () => {
    expect(equivalent(parse('p ∨ (p ∧ q)'), parse('p')).equal).toBe(true);
  });
  it('đề thi: ¬(p ∨ q) ∨ ((¬p ∧ q) ∨ ¬q) ≡ ¬(q ∧ p)', () => {
    expect(equivalent(parse('¬(p ∨ q) ∨ ((¬p ∧ q) ∨ ¬q)'), parse('¬(q ∧ p)')).equal).toBe(true);
  });
  it('đề thi: p → (q → r) ≡ q → (p → r)', () => {
    expect(equivalent(parse('p → (q → r)'), parse('q → (p → r)')).equal).toBe(true);
  });
  it('đề thi: p ↔ q và ¬p ↔ ¬q tương đương; p ↔ q và p ↔ ¬q thì không', () => {
    expect(equivalent(parse('p ↔ q'), parse('¬p ↔ ¬q')).equal).toBe(true);
    expect(equivalent(parse('p ↔ q'), parse('p ↔ ¬q')).equal).toBe(false);
  });
  it('phân loại hằng đúng, hằng sai, thoả được', () => {
    expect(classify(parse('(p ∧ (p → q)) → q'))).toBe('hang-dung');
    expect(classify(parse('p ∧ ¬p'))).toBe('hang-sai');
    expect(classify(parse('p → q'))).toBe('thoa-duoc');
  });
});

describe('checkArgument', () => {
  it('modus ponens hợp lệ', () => {
    expect(checkArgument([parse('p'), parse('p → q')], parse('q')).valid).toBe(true);
  });
  it('khẳng định hệ quả không hợp lệ, có phản ví dụ', () => {
    const r = checkArgument([parse('q'), parse('p → q')], parse('p'));
    expect(r.valid).toBe(false);
    expect(r.counterexamples).toEqual([{ p: false, q: true }]);
  });
  it('đề thi giữa kỳ 2026–2027 đề 1: p∨s, p→(q→r), t→q, ¬s ⊢ ¬r→¬t hợp lệ', () => {
    const prem = ['p ∨ s', 'p → (q → r)', 't → q', '¬s'].map(parse);
    expect(checkArgument(prem, parse('¬r → ¬t')).valid).toBe(true);
  });
  it('đề thi giữa kỳ 2026–2027 đề 2: p∧q, p→(q∧r), r→(s∨t), ¬s ⊢ t hợp lệ', () => {
    const prem = ['p ∧ q', 'p → (q ∧ r)', 'r → (s ∨ t)', '¬s'].map(parse);
    expect(checkArgument(prem, parse('t')).valid).toBe(true);
  });
});

describe('dạng chính tắc', () => {
  it('dạng tuyển chính tắc của x ⊕ y', () => {
    const d = canonicalDNF(parse('x ⊕ y'));
    expect(d.minterms).toEqual([1, 2]);
    expect(d.text).toBe("x'y + xy'");
  });
  it('dạng hội chính tắc của x ⊕ y', () => {
    const c = canonicalCNF(parse('x ⊕ y'));
    expect(c.maxterms).toEqual([0, 3]);
    expect(c.text).toBe("(x + y)(x' + y')");
  });
  it('hằng sai không có từ tối tiểu', () => {
    expect(canonicalDNF(parse('x ∧ ¬x')).text).toBe('0');
    expect(canonicalCNF(parse('x ∨ ¬x')).text).toBe('1');
  });
  it('đề thi 2020–2021: f(x,y,z)=1 khi và chỉ khi xy = 0 có 6 từ tối tiểu', () => {
    const d = canonicalDNF(parse("(xy)'"), ['x', 'y', 'z']);
    expect(d.minterms).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe('format', () => {
  it('in tối thiểu dấu ngoặc theo độ ưu tiên', () => {
    expect(format(parse('((p ∧ q)) ∨ r'))).toBe('p ∧ q ∨ r');
    expect(format(parse('p ∧ (q ∨ r)'))).toBe('p ∧ (q ∨ r)');
    expect(format(parse('(p → q) → r'))).toBe('(p → q) → r');
  });
  it('kiểu Boole: ¬ thành dấu phẩy trên, ∧ thành ghép', () => {
    expect(format(parse('¬x ∧ (y ∨ ¬z)'), 'boole')).toBe("x'(y + z')");
    expect(format(parse('¬(x ∧ y)'), 'boole')).toBe("(xy)'");
  });
  it('kiểu LaTeX', () => {
    expect(format(parse('¬p ∧ q → r'), 'latex')).toBe('\\neg p \\land q \\rightarrow r');
    expect(format(parse('¬(x ∨ y)'), 'latex-boole')).toBe('\\overline{x + y}');
  });
});
