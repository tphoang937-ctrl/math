import { describe, it, expect } from 'vitest';
import {
  parseFormula,
  variables,
  evaluate,
  toTex,
  truthTable,
  classify,
  compare,
  LogicError,
} from '../../../src/components/tuong-tac/co-so-toan/lib/logic';

const ev = (s: string, env: Record<string, boolean>) => evaluate(parseFormula(s), env);

describe('phân tích công thức lôgic', () => {
  it('nhận các cách gõ của năm phép toán', () => {
    for (const s of ['¬p', '~p', '!p']) expect(toTex(parseFormula(s))).toBe('\\overline{p}');
    for (const s of ['p ∧ q', 'p & q', 'p^q', 'pq', 'p.q']) expect(toTex(parseFormula(s))).toBe('p \\wedge q');
    for (const s of ['p ∨ q', 'p | q', 'p + q']) expect(toTex(parseFormula(s))).toBe('p \\vee q');
    for (const s of ['p → q', 'p -> q', 'p => q', 'p ⇒ q']) expect(toTex(parseFormula(s))).toBe('p \\Rightarrow q');
    for (const s of ['p ↔ q', 'p <-> q', 'p <=> q', 'p ⇔ q']) expect(toTex(parseFormula(s))).toBe('p \\Leftrightarrow q');
  });
  it('thứ tự ưu tiên ¬ > ∧ > ∨ > ⇒ > ⇔', () => {
    expect(toTex(parseFormula('p ∨ q ∧ r'))).toBe('p \\vee q \\wedge r');
    expect(ev('p ∨ q ∧ r', { p: true, q: false, r: false })).toBe(true);
    expect(ev('¬p ∧ q', { p: false, q: true })).toBe(true);
    expect(ev('p → q ↔ ¬q → ¬p', { p: true, q: false })).toBe(true);
    expect(ev('p ∧ q → r', { p: true, q: true, r: false })).toBe(false);
  });
  it('phép kéo theo kết hợp phải', () => {
    // p → (q → r): p=1, q=0, r=0 cho 1; (p → q) → r cho 1 → 0? (1→0)=0, 0→0 = 1. Chọn bộ phân biệt:
    // p=0, q=?, r=0: p → (q → r) = 1, (p → q) → r = 1 → 0 = 0.
    expect(ev('p → q → r', { p: false, q: true, r: false })).toBe(true);
  });
  it('hội ngầm định theo quy ước giáo trình: pq, p(q ∨ r), ¬(pq)', () => {
    expect(ev('pq ∨ ¬r', { p: true, q: true, r: true })).toBe(true);
    expect(ev('p(q ∨ r)', { p: true, q: false, r: true })).toBe(true);
    expect(toTex(parseFormula('¬(pq)'))).toBe('\\overline{p \\wedge q}');
  });
  it('hằng 0 và 1', () => {
    expect(ev('p ∨ 1', { p: false })).toBe(true);
    expect(ev('p ∧ 0', { p: true })).toBe(false);
  });
  it('in ngoặc tối thiểu', () => {
    expect(toTex(parseFormula('(p ∨ q) ∧ r'))).toBe('(p \\vee q) \\wedge r');
    expect(toTex(parseFormula('(p → q) → r'))).toBe('(p \\Rightarrow q) \\Rightarrow r');
    expect(toTex(parseFormula('p → (q → r)'))).toBe('p \\Rightarrow q \\Rightarrow r');
    expect(toTex(parseFormula('((p))'))).toBe('p');
  });
  it('báo lỗi rõ ràng', () => {
    expect(() => parseFormula('')).toThrow(LogicError);
    expect(() => parseFormula('p ∧')).toThrow(LogicError);
    expect(() => parseFormula('(p ∨ q')).toThrow(/ngoặc/);
    expect(() => parseFormula('p ? q')).toThrow(/ký tự/i);
  });
  it('biến được sắp theo bảng chữ cái', () => {
    expect(variables(parseFormula('r → (q ∧ p) ∨ r'))).toEqual(['p', 'q', 'r']);
  });
});

describe('bảng chân lí', () => {
  it('kéo theo: chỉ sai khi 1 ⇒ 0; dòng xếp 11, 10, 01, 00', () => {
    const t = truthTable(parseFormula('p → q'));
    expect(t.vars).toEqual(['p', 'q']);
    expect(t.rows.map((r) => r.env)).toEqual([
      { p: true, q: true },
      { p: true, q: false },
      { p: false, q: true },
      { p: false, q: false },
    ]);
    expect(t.rows.map((r) => r.value)).toEqual([true, false, true, true]);
  });
  it('liệt kê các công thức con từ trong ra ngoài, không lặp', () => {
    const t = truthTable(parseFormula('¬(p ∧ q) ↔ ¬p ∨ ¬q'));
    expect(t.columns.map((c) => c.tex)).toEqual([
      'p \\wedge q',
      '\\overline{p \\wedge q}',
      '\\overline{p}',
      '\\overline{q}',
      '\\overline{p} \\vee \\overline{q}',
      '\\overline{p \\wedge q} \\Leftrightarrow \\overline{p} \\vee \\overline{q}',
    ]);
    expect(t.rows).toHaveLength(4);
    expect(t.rows.every((r) => r.values.length === t.columns.length)).toBe(true);
  });
  it('3 biến cho 8 dòng, 4 biến cho 16 dòng', () => {
    expect(truthTable(parseFormula('p ∧ q ∨ r')).rows).toHaveLength(8);
    expect(truthTable(parseFormula('(p → q) ∧ (r → s)')).rows).toHaveLength(16);
  });
});

describe('phân loại và so sánh', () => {
  it('hằng đúng, hằng sai, thoả được', () => {
    expect(classify(parseFormula('p ∨ ¬p'))).toBe('hang-dung');
    expect(classify(parseFormula('(p → q) ∧ p → q'))).toBe('hang-dung'); // modus ponens
    expect(classify(parseFormula('p ∧ ¬p'))).toBe('hang-sai');
    expect(classify(parseFormula('p → q'))).toBe('thoa-duoc');
  });
  it('một số luật trong 21 đẳng thức cơ bản', () => {
    const eq = (a: string, b: string) => compare(parseFormula(a), parseFormula(b)).equivalent;
    expect(eq('p → q', '¬p ∨ q')).toBe(true);
    expect(eq('p → q', '¬(p ∧ ¬q)')).toBe(true);
    expect(eq('p → q', '¬q → ¬p')).toBe(true);
    expect(eq('¬(p ∨ q)', '¬p ∧ ¬q')).toBe(true);
    expect(eq('p ∨ qr', '(p ∨ q)(p ∨ r)')).toBe(true);
    expect(eq('p ↔ q', '¬p ↔ ¬q')).toBe(true);
    expect(eq('p → q', 'q → p')).toBe(false);
  });
  it('so sánh trả về các dòng khác nhau trên tập biến chung', () => {
    const c = compare(parseFormula('p → q'), parseFormula('q → p'));
    expect(c.vars).toEqual(['p', 'q']);
    expect(c.rows.filter((r) => r.a !== r.b).map((r) => r.env)).toEqual([
      { p: true, q: false },
      { p: false, q: true },
    ]);
    const d = compare(parseFormula('p ∨ (p ∧ q)'), parseFormula('p'));
    expect(d.vars).toEqual(['p', 'q']);
    expect(d.equivalent).toBe(true);
  });
});
