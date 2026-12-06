/** Dựng bảng kết quả kiểu SPSS từ số liệu tóm tắt (src/components/tuong-tac/thong-ke/lib/spss.ts). */
import { describe, expect, it } from 'vitest';
import { soSpss, sigSpss, bangOneSample, bangBinomial, bangPaired, bangIndependent, bangAnova, bangCrosstabs, bangMannWhitney, bangWilcoxon, bangKruskal, bangCorrelations, bangRegression } from '../../../src/components/tuong-tac/thong-ke/lib/spss';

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

describe('bảng Crosstabs / Chi-Square', () => {
  it('bảng 3×3: Count, Expected Count, % trong hàng; Chi-Square Tests và chú thích', () => {
    const b = bangCrosstabs({ bien_hang: 'Hút thuốc', bien_cot: 'Huyết áp', ten_hang: ['Không hút', 'Hút ít', 'Thường xuyên'], ten_cot: ['Thấp', 'Bình thường', 'Cao'], O: [[15, 80, 20], [8, 20, 16], [4, 8, 29]] });
    expect(b.bang.map((x) => x.tieu_de)).toEqual(['Hút thuốc * Huyết áp Crosstabulation', 'Chi-Square Tests']);
    expect(gts(b, 0, 0)).toEqual(['15', '80', '20', '115']);
    expect(gts(b, 0, 1)).toEqual(['15.5', '62.1', '37.4', '115.0']);
    expect(gts(b, 0, 2)).toEqual(['13.0%', '69.6%', '17.4%', '100.0%']);
    const t = b.bang[1]!;
    expect(t.hang.map((h) => h.nhan[0])).toEqual(['Pearson Chi-Square', 'Likelihood Ratio', 'Linear-by-Linear Association', 'N of Valid Cases']);
    expect(gts(b, 1, 0)).toEqual(['42.662ᵃ', '4', '.000']);
    expect(gts(b, 1, 1)[0]).toBe('42.168');
    expect(gts(b, 1, 2)).toEqual(['21.171', '1', '.000']);
    expect(t.chu_thich?.[0]).toBe('a. 0 cells (0.0%) have expected count less than 5. The minimum expected count is 5.54.');
  });
  it('bảng 2×2 có Continuity Correction và Fisher', () => {
    const b = bangCrosstabs({ bien_hang: 'Ca', bien_cot: 'Chờ lâu', ten_hang: ['Ngày', 'Tối'], ten_cot: ['Không', 'Có'], O: [[33, 14], [36, 17]] });
    const t = b.bang[1]!;
    expect(t.hang.map((h) => h.nhan[0])).toEqual(['Pearson Chi-Square', 'Continuity Correctionᵇ', 'Likelihood Ratio', "Fisher's Exact Test", 'Linear-by-Linear Association', 'N of Valid Cases']);
    expect(gts(b, 1, 1)).toEqual(['.001', '1', '.976', '']);
    expect(gts(b, 1, 3)[3]).toBe('.832');
    expect(t.chu_thich?.[1]).toBe('b. Computed only for a 2x2 table');
  });
});

describe('bảng phi tham số', () => {
  it('Mann–Whitney: Ranks và Test Statistics', () => {
    const b = bangMannWhitney({ ten: 'Điểm', nhom1: 'A', nhom2: 'B', a: [12, 15, 9, 20, 15, 11, 18], b: [22, 15, 25, 19, 30, 21] });
    expect(gts(b, 0, 0)).toEqual(['7', '4.57', '32.00']);
    expect(gts(b, 0, 1)).toEqual(['6', '9.83', '59.00']);
    expect(b.bang[1]!.hang.map((h) => h.o[0]?.gt)).toEqual(['4.000', '59.000', '-2.442', '.015']);
  });
  it('Wilcoxon: hiệu lấy biến thứ hai trừ biến thứ nhất như SPSS', () => {
    const b = bangWilcoxon({ ten1: 'Trước', ten2: 'Sau', x: [10, 12, 9, 15, 11, 14, 8, 13], y: [12, 15, 9, 18, 10, 17, 12, 16] });
    expect(gts(b, 0, 0)).toEqual(['1ᵃ', '1.00', '1.00']);
    expect(gts(b, 0, 1)).toEqual(['6ᵇ', '4.50', '27.00']);
    expect(gts(b, 0, 2)[0]).toBe('1ᶜ');
    expect(b.bang[1]!.hang.map((h) => h.o[0]?.gt)).toEqual(['-2.238ᵈ', '.025']);
    expect(b.bang[1]!.chu_thich?.[0]).toContain('Based on negative ranks');
  });
  it('Kruskal–Wallis', () => {
    const b = bangKruskal({ ten: 'Y', nhom: [{ ten: 'A', x: [1, 2, 3, 4, 10] }, { ten: 'B', x: [2, 3, 3, 4, 5] }, { ten: 'C', x: [5, 6, 8, 9, 12] }] });
    expect(gts(b, 0, 2)).toEqual(['5', '12.10']);
    expect(b.bang[1]!.hang.map((h) => h.o[0]?.gt)).toEqual(['6.385', '2', '.041']);
  });
});

describe('bảng tương quan và hồi quy', () => {
  const x = [1, 2, 3, 4, 5, 6, 7, 8];
  const y = [52, 55, 61, 60, 68, 70, 75, 79];
  it('Correlations: ma trận đối xứng, ** khi Sig. < 0,01', () => {
    const b = bangCorrelations({ ten_x: 'Giờ học', ten_y: 'Điểm', x, y });
    const t = b.bang[0]!;
    expect(t.cot).toEqual(['Giờ học', 'Điểm']);
    expect(t.hang.map((h) => h.nhan)).toEqual([
      ['Giờ học', 'Pearson Correlation'], ['', 'Sig. (2-tailed)'], ['', 'N'],
      ['Điểm', 'Pearson Correlation'], ['', 'Sig. (2-tailed)'], ['', 'N'],
    ]);
    expect(gts(b, 0, 0)).toEqual(['1', '.988**']);
    expect(gts(b, 0, 1)).toEqual(['', '.000']);
    expect(gts(b, 0, 2)).toEqual(['8', '8']);
    expect(gts(b, 0, 3)).toEqual(['.988**', '1']);
    expect(t.chu_thich?.[0]).toBe('**. Correlation is significant at the 0.01 level (2-tailed).');
  });
  it('Regression: Model Summary, ANOVA, Coefficients', () => {
    const b = bangRegression({ ten_x: 'Giờ học', ten_y: 'Điểm', x, y });
    expect(b.bang.map((t) => t.tieu_de)).toEqual(['Model Summary', 'ANOVAᵃ', 'Coefficientsᵃ']);
    expect(gts(b, 0, 0)).toEqual(['.988ᵃ', '.976', '.972', '1.58865']);
    expect(b.bang[0]!.chu_thich?.[0]).toBe('a. Predictors: (Constant), Giờ học');
    expect(b.bang[1]!.hang.map((h) => h.nhan[1])).toEqual(['Regression', 'Residual', 'Total']);
    expect(gts(b, 1, 0)).toEqual(['624.857', '1', '624.857', '247.585', '.000ᵇ']);
    expect(gts(b, 1, 1)).toEqual(['15.143', '6', '2.524', '', '']);
    expect(gts(b, 1, 2)).toEqual(['640.000', '7', '', '', '']);
    expect(b.bang[1]!.chu_thich).toEqual(['a. Dependent Variable: Điểm', 'b. Predictors: (Constant), Giờ học']);
    expect(b.bang[2]!.hang.map((h) => h.nhan[1])).toEqual(['(Constant)', 'Giờ học']);
    expect(gts(b, 2, 0)).toEqual(['47.643', '1.238', '', '38.488', '.000']);
    expect(gts(b, 2, 1)).toEqual(['3.857', '.245', '.988', '15.735', '.000']);
    expect(b.giai_thich['b1']?.thay_so).toContain('3{,}857');
  });
});
