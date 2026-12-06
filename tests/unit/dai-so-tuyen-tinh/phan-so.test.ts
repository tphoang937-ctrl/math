import { describe, expect, it } from 'vitest';
import { ps, cong, tru, nhan, chia, am, bang, laKhong, toNumber, toTex, toText, docPhanSo, nghichDao } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

describe('phân số chính xác', () => {
  it('tự rút gọn và đưa dấu lên tử', () => {
    expect(toText(ps(6, -4))).toBe('−3/2');
    expect(toText(ps(0, -5))).toBe('0');
    expect(toText(ps(10, 5))).toBe('2');
  });
  it('không cho mẫu bằng 0', () => {
    expect(() => ps(1, 0)).toThrow(/mẫu/);
    expect(() => chia(ps(1), ps(0))).toThrow(/chia cho 0/);
    expect(() => nghichDao(ps(0))).toThrow(/chia cho 0/);
  });
  it('bốn phép toán', () => {
    expect(toText(cong(ps(1, 2), ps(1, 3)))).toBe('5/6');
    expect(toText(tru(ps(1, 2), ps(1, 3)))).toBe('1/6');
    expect(toText(nhan(ps(-2, 3), ps(9, 4)))).toBe('−3/2');
    expect(toText(chia(ps(1, 2), ps(-3, 4)))).toBe('−2/3');
    expect(toText(am(ps(-5, 7)))).toBe('5/7');
    expect(toText(nghichDao(ps(-5, 7)))).toBe('−7/5');
  });
  it('so sánh và chuyển kiểu', () => {
    expect(bang(ps(2, 4), ps(1, 2))).toBe(true);
    expect(laKhong(ps(0, 3))).toBe(true);
    expect(toNumber(ps(-7, 4))).toBeCloseTo(-1.75);
  });
  it('dạng LaTeX', () => {
    expect(toTex(ps(3))).toBe('3');
    expect(toTex(ps(-3))).toBe('-3');
    expect(toTex(ps(-3, 2))).toBe('-\\frac{3}{2}');
    expect(toTex(ps(25, 9))).toBe('\\frac{25}{9}');
  });
  it('đọc từ chuỗi người dùng nhập', () => {
    expect(toText(docPhanSo('3/6')!)).toBe('1/2');
    expect(toText(docPhanSo(' -4 ')!)).toBe('−4');
    expect(toText(docPhanSo('−2/8')!)).toBe('−1/4');
    expect(toText(docPhanSo('0,25')!)).toBe('1/4');
    expect(toText(docPhanSo('1.5')!)).toBe('3/2');
    expect(docPhanSo('abc')).toBeNull();
    expect(docPhanSo('1/0')).toBeNull();
    expect(docPhanSo('')).toBeNull();
  });
  it('số lớn không tràn (dùng bigint)', () => {
    let x = ps(1);
    for (let i = 0; i < 40; i++) x = nhan(x, ps(1_000_003, 7));
    for (let i = 0; i < 40; i++) x = chia(x, ps(1_000_003, 7));
    expect(toText(x)).toBe('1');
  });
});
