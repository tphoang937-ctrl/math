/** So sánh trung bình: t theo cặp, hai mẫu độc lập (gộp, Welch), Levene, ANOVA một nhân tố, Tukey HSD (lib/so-sanh.ts); đối chiếu scipy và bảng SPSS. */
import { describe, expect, it } from 'vitest';
import { tCap, sdHieu, tHaiMau, levene, anova, anovaTuDuLieu, ptukey, qtukey, tukey } from '../../../src/components/tuong-tac/thong-ke/lib/so-sanh';

describe('t theo cặp', () => {
  it('Paired Samples Test từ trung bình và độ lệch chuẩn của hiệu', () => {
    const r = tCap({ dbar: -1, sd: 1.242, n: 36 });
    expect(r.se).toBeCloseTo(0.207, 6);
    expect(r.t).toBeCloseTo(-4.8309, 3);
    expect(r.df).toBe(35);
    expect(r.ciDuoi).toBeCloseTo(-1.42023, 4);
    expect(r.ciTren).toBeCloseTo(-0.57977, 4);
  });
  it('độ lệch chuẩn của hiệu từ hệ số tương quan', () => {
    // S_d² = S1² + S2² − 2 r S1 S2 (bảng Paired Samples Correlations r = .323)
    expect(sdHieu(1.035, 1.332, 0.323)).toBeCloseTo(Math.sqrt(1.035 ** 2 + 1.332 ** 2 - 2 * 0.323 * 1.035 * 1.332), 10);
    expect(sdHieu(1.035, 1.332, 0.323)).toBeCloseTo(1.3982, 3); // khớp S_d = 1.398 trong Paired Samples Test;
  });
});

describe('hai mẫu độc lập', () => {
  const r = tHaiMau({ n1: 18, m1: 57.1111, s1: 4.84936, n2: 20, m2: 62.1, s2: 3.53777 });
  it('phương sai gộp (Equal variances assumed)', () => {
    expect(r.md).toBeCloseTo(-4.9889, 4);
    expect(r.gop.sp2).toBeCloseTo(17.7105, 3);
    expect(r.gop.se).toBeCloseTo(1.36727, 4);
    expect(r.gop.t).toBeCloseTo(-3.6488, 3);
    expect(r.gop.df).toBe(36);
    expect(r.gop.ciDuoi).toBeCloseTo(-7.7619, 3);
    expect(r.gop.ciTren).toBeCloseTo(-2.2159, 3);
    expect(r.gop.p2).toBeCloseTo(0.000828, 5);
  });
  it('Welch (Equal variances not assumed)', () => {
    expect(r.welch.se).toBeCloseTo(1.39005, 4);
    expect(r.welch.t).toBeCloseTo(-3.589, 3);
    expect(r.welch.df).toBeCloseTo(30.853, 2);
    expect(r.welch.ciDuoi).toBeCloseTo(-7.825, 2);
  });
});

describe('Levene (theo trung bình) và ANOVA', () => {
  it('Levene từ dữ liệu gốc khớp scipy', () => {
    const l = levene([[1, 2, 3, 4, 10], [2, 3, 3, 4, 5], [5, 6, 8, 9, 12]]);
    expect(l.F).toBeCloseTo(1.1451058, 6);
    expect(l.df1).toBe(2);
    expect(l.df2).toBe(12);
    expect(l.p).toBeCloseTo(0.3506352, 5);
  });
  it('ANOVA từ dữ liệu gốc khớp scipy f_oneway', () => {
    const a = anovaTuDuLieu([[1, 2, 3, 4, 10], [2, 3, 3, 4, 5], [5, 6, 8, 9, 12]]);
    expect(a.F).toBeCloseTo(4.4037559, 6);
    expect(a.p).toBeCloseTo(0.0367931, 5);
  });
  it('ANOVA từ bảng Descriptives (ba giống lúa)', () => {
    const a = anova([
      { n: 40, mean: 59.473, s: 4.4 },
      { n: 44, mean: 60.934, s: 4.889 },
      { n: 38, mean: 65.837, s: 4.214 },
    ]);
    expect(a.tb).toBeCloseTo(61.98215, 4);
    expect(a.ssb).toBeCloseTo(864.8476, 2);
    expect(a.ssw).toBeCloseTo(2439.878, 2);
    expect(a.dfb).toBe(2);
    expect(a.dfw).toBe(119);
    expect(a.msw).toBeCloseTo(20.50318, 4);
    expect(a.F).toBeCloseTo(21.0906, 3);
    expect(a.p).toBeLessThan(1e-7);
  });
});

describe('Tukey HSD', () => {
  it('phân phối khoảng biến thiên chuẩn hoá', () => {
    expect(qtukey(0.95, 3, 119)).toBeCloseTo(3.35649, 3);
    expect(qtukey(0.95, 4, 20)).toBeCloseTo(3.95829, 3);
    expect(1 - ptukey(3.5, 4, 20)).toBeCloseTo(0.094958, 4);
  });
  it('Multiple Comparisons như SPSS', () => {
    const g = [
      { n: 40, mean: 59.473, s: 4.4 },
      { n: 44, mean: 60.934, s: 4.889 },
      { n: 38, mean: 65.837, s: 4.214 },
    ];
    const c = tukey(g);
    const ab = c.find((x) => x.i === 0 && x.j === 1)!;
    expect(ab.md).toBeCloseTo(-1.461, 6);
    expect(ab.se).toBeCloseTo(0.98922, 4);
    expect(ab.p).toBeCloseTo(0.30564, 3);
    expect(ab.ciDuoi).toBeCloseTo(-3.8088, 3);
    expect(ab.ciTren).toBeCloseTo(0.8868, 3);
    const bc = c.find((x) => x.i === 1 && x.j === 2)!;
    expect(bc.p).toBeCloseTo(9.505e-6, 6);
    const ca = tukey([
      { n: 26, mean: 37.69, s: 21.782 },
      { n: 31, mean: 37.42, s: 18.433 },
      { n: 43, mean: 53.02, s: 23.557 },
    ]).find((x) => x.i === 0 && x.j === 2)!;
    expect(ca.se).toBeCloseTo(5.37233, 4);
    expect(ca.p).toBeCloseTo(0.014496, 3);
  });
});
