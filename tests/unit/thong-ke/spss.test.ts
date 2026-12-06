/** Dựng bảng kết quả kiểu SPSS từ số liệu tóm tắt (src/components/tuong-tac/thong-ke/lib/spss.ts). */
import { describe, expect, it } from 'vitest';
import { soSpss, sigSpss, bangOneSample, bangBinomial, bangPaired, bangIndependent, bangAnova } from '../../../src/components/tuong-tac/thong-ke/lib/spss';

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

const gts = (b: { bang: { hang: { o: ({ gt: string } | null)[] }[] }[] }, bang: number, hang: number) => b.bang[bang]!.hang[hang]!.o.map((x) => x?.gt ?? '');

describe('bảng Paired-Samples T Test', () => {
  it('ba bảng; S_d suy từ hệ số tương quan', () => {
    const b = bangPaired({ ten1: 'Quy trình cũ', ten2: 'Quy trình mới', n: 59, m1: 7.29, s1: 1.035, m2: 8.19, s2: 1.332, r: 0.323, dbar: -0.898 });
    expect(b.bang.map((x) => x.tieu_de)).toEqual(['Paired Samples Statistics', 'Paired Samples Correlations', 'Paired Samples Test']);
    expect(gts(b, 0, 0)).toEqual(['7.29', '59', '1.035', '.135']);
    expect(gts(b, 1, 0)).toEqual(['59', '.323', '.013']);
    expect(gts(b, 2, 0)).toEqual(['-.898', '1.398', '.182', '-1.262', '-.534', '-4.933', '58', '.000']);
    expect(b.giai_thich['sd']!.thay_so).toContain('0{,}323');
  });
  it('thiếu r và S_d: ô S_d ghi rõ không suy ra được', () => {
    const b = bangPaired({ ten1: 'Trước', ten2: 'Sau', n: 40, m1: 7.2, s1: 1.067, m2: 8.03, s2: 1.441 });
    expect(b.bang).toHaveLength(1);
    expect(b.giai_thich['p_se1']!.thay_so).toContain('0{,}169');
  });
});

describe('bảng Independent-Samples T Test', () => {
  const b = bangIndependent({ ten: 'Năng suất', nhom1: 'Giống lúa A', nhom2: 'Giống lúa B', n1: 18, m1: 57.1111, s1: 4.84936, n2: 20, m2: 62.1, s2: 3.53777, levene: { F: 1.667, sig: 0.205 } });
  it('Group Statistics và hai hàng của bảng kiểm định', () => {
    expect(gts(b, 0, 1)).toEqual(['20', '62.10', '3.538', '.791']);
    expect(gts(b, 1, 0)).toEqual(['1.667', '.205', '-3.649', '36', '.001', '-4.98890', '1.36727', '-7.76186', '-2.21594']);
    expect(gts(b, 1, 1).slice(2, 5)).toEqual(['-3.589', '30.853', '.001']);
    expect(gts(b, 1, 1).slice(0, 2)).toEqual(['', '']);
  });
  it('giải thích cách chọn hàng nhờ Levene', () => {
    expect(b.giai_thich['lev_sig']!.y_nghia).toContain('Equal variances assumed');
    expect(b.giai_thich['w_df']!.cong_thuc).toContain('\\frac');
  });
});

describe('bảng One-Way ANOVA', () => {
  const b = bangAnova({
    ten: 'Năng suất',
    nhom: [
      { ten: 'Giống A', n: 40, mean: 59.473, s: 4.4 },
      { ten: 'Giống B', n: 44, mean: 60.934, s: 4.889 },
      { ten: 'Giống C', n: 38, mean: 65.837, s: 4.214 },
    ],
    levene: { F: 0.592, sig: 0.555 },
    tukey: true,
    so_le: 3,
  });
  it('Descriptives có hàng Total; Levene; ANOVA; Tukey', () => {
    expect(b.bang.map((x) => x.tieu_de)).toEqual(['Descriptives', 'Test of Homogeneity of Variances', 'ANOVA', 'Multiple Comparisons']);
    expect(gts(b, 0, 3).slice(0, 3)).toEqual(['122', '61.982', '5.226']);
    expect(gts(b, 1, 0)).toEqual(['.592', '2', '119', '.555']);
    expect(gts(b, 2, 0)).toEqual(['864.848', '2', '432.424', '21.091', '.000']);
    expect(gts(b, 2, 1)).toEqual(['2439.878', '119', '20.503', '', '']);
    expect(gts(b, 3, 0)).toEqual(['-1.461', '.989', '.306', '-3.809', '.887']);
    expect(gts(b, 3, 1)[0]).toBe('-6.364*');
  });
});
