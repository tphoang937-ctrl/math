/** Dựng bảng kết quả kiểu SPSS từ số liệu tóm tắt (src/components/tuong-tac/thong-ke/lib/spss.ts). */
import { describe, expect, it } from 'vitest';
import { soSpss, sigSpss, bangOneSample, bangBinomial } from '../../../src/components/tuong-tac/thong-ke/lib/spss';

const o = (b: ReturnType<typeof bangOneSample>, bang: number, hang: number, cot: number) => b.bang[bang]!.hang[hang]!.o[cot];

describe('định dạng số kiểu SPSS', () => {
  it('bỏ số 0 đứng đầu, Sig. nhỏ in .000', () => {
    expect(soSpss(0.068, 3)).toBe('.068');
    expect(soSpss(-0.3139, 2)).toBe('-.31');
    expect(soSpss(44.2, 2)).toBe('44.20');
    expect(sigSpss(0.0678)).toBe('.068');
    expect(sigSpss(0.0000003)).toBe('.000');
  });
});

describe('bảng One-Sample T Test', () => {
  const b = bangOneSample({ ten: 'Thời gian chờ', n: 100, mean: 44.2, s: 22.749, mu0: 40 });
  it('hai bảng với đúng các ô như SPSS in', () => {
    expect(b.bang).toHaveLength(2);
    expect(b.bang[0]!.tieu_de).toBe('One-Sample Statistics');
    expect(o(b, 0, 0, 3)?.gt).toBe('2.275');
    expect(b.bang[1]!.phu_de).toBe('Test Value = 40');
    expect(o(b, 1, 0, 0)?.gt).toBe('1.846');
    expect(o(b, 1, 0, 1)?.gt).toBe('99');
    expect(o(b, 1, 0, 2)?.gt).toBe('.068');
    expect(o(b, 1, 0, 4)?.gt).toBe('-.31');
    expect(o(b, 1, 0, 5)?.gt).toBe('8.71');
  });
  it('mỗi ô có giải thích; công thức thay đúng số', () => {
    const t = b.giai_thich[o(b, 1, 0, 0)!.id!]!;
    expect(t.ten).toContain('t');
    expect(t.cong_thuc).toContain('\\frac');
    expect(t.thay_so).toContain('4{,}2');
    expect(t.thay_so).toContain('1{,}846');
    const sig = b.giai_thich[o(b, 1, 0, 2)!.id!]!;
    expect(sig.y_nghia).toContain('p-value');
  });
});

describe('bảng Binomial Test', () => {
  it('chiều đối thuyết suy từ tỉ lệ quan sát, Exact Sig. một phía', () => {
    const b = bangBinomial({ ten: 'Sinh viên năm thứ nhất', nhom1: 'Có Laptop', nhom2: 'Chưa có Laptop', k: 260, n: 400, p0: 0.7 });
    const h = b.bang[0]!.hang;
    expect(h[0]!.o.map((x) => x?.gt ?? '')).toEqual(['260', '.65', '.7', '.018ᵃ']);
    expect(h[1]!.o[0]?.gt).toBe('140');
    expect(h[2]!.o[0]?.gt).toBe('400');
    expect(b.bang[0]!.chu_thich?.[0]).toContain('< .7');
  });
});
