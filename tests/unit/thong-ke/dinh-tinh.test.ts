/** Dữ liệu định tính và phi tham số: hai tỉ lệ, bảng chéo χ², phù hợp, Mann–Whitney, Wilcoxon, Kruskal–Wallis (lib/dinh-tinh.ts, lib/phi-tham-so.ts); đối chiếu scipy và bảng SPSS. */
import { describe, expect, it } from 'vitest';
import { zHaiTiLe, bangCheo, phuHop } from '../../../src/components/tuong-tac/thong-ke/lib/dinh-tinh';
import { xepHang, mannWhitney, wilcoxon, kruskal } from '../../../src/components/tuong-tac/thong-ke/lib/phi-tham-so';

describe('hai tỉ lệ', () => {
  it('z với tỉ lệ gộp; z² bằng Pearson χ² của bảng 2×2', () => {
    const r = zHaiTiLe({ k1: 14, n1: 47, k2: 17, n2: 53 });
    expect(r.phat1).toBeCloseTo(0.29787, 4);
    expect(r.pGop).toBeCloseTo(0.31, 6);
    expect(r.z).toBeCloseTo(-0.246935, 5);
    expect(r.p2).toBeCloseTo(0.804959, 5);
    expect(r.z ** 2).toBeCloseTo(bangCheo([[14, 33], [17, 36]]).chi2, 8);
  });
});

describe('bảng chéo', () => {
  const b = bangCheo([[15, 80, 20], [8, 20, 16], [4, 8, 29]]);
  it('tần số kỳ vọng, Pearson, Likelihood Ratio, Linear-by-Linear', () => {
    expect(b.E[0]![0]).toBeCloseTo(15.525, 6);
    expect(b.E[2]![0]).toBeCloseTo(5.535, 6);
    expect(b.minE).toBeCloseTo(5.535, 6);
    expect(b.soONho5).toBe(0);
    expect(b.df).toBe(4);
    expect(b.chi2).toBeCloseTo(42.662039, 5);
    expect(b.p).toBeCloseTo(1.216086e-8, 12);
    expect(b.G2).toBeCloseTo(42.16791, 4);
    expect(b.linear).toBeCloseTo(21.170955, 5);
    expect(b.dongGop[2]![2]).toBeCloseTo((29 - 13.325) ** 2 / 13.325, 8);
  });
  it('bảng 2×2: hiệu chỉnh Yates và Fisher chính xác', () => {
    const c = bangCheo([[33, 14], [36, 17]]);
    expect(c.chi2).toBeCloseTo(0.0609769, 6);
    expect(c.yates).toBeCloseTo(0.00091963, 7);
    expect(c.fisher).toBeCloseTo(0.8317756, 5);
    expect(c.linear).toBeCloseTo(0.0603671, 6);
  });
  it('kiểm định phù hợp', () => {
    const r = phuHop([18, 46, 36], [1 / 3, 1 / 3, 1 / 3]);
    expect(r.chi2).toBeCloseTo(12.08, 6);
    expect(r.df).toBe(2);
    expect(r.p).toBeCloseTo(0.00238156, 6);
  });
});

describe('phi tham số', () => {
  it('xếp hạng có hạng trung bình khi trùng', () => {
    expect(xepHang([12, 15, 9, 15, 11])).toEqual([3, 4.5, 1, 4.5, 2]);
  });
  it('Mann–Whitney như SPSS (U nhỏ hơn, W, Z hiệu chỉnh trùng hạng)', () => {
    const r = mannWhitney([12, 15, 9, 20, 15, 11, 18], [22, 15, 25, 19, 30, 21]);
    expect(r.R1).toBe(32);
    expect(r.R2).toBe(59);
    expect(r.U).toBe(4);
    expect(r.W).toBe(59);
    expect(r.z).toBeCloseTo(-2.442026, 5);
    expect(r.p2).toBeCloseTo(0.0146051, 6);
  });
  it('Mann–Whitney: W là tổng hạng của nhóm cỡ nhỏ hơn (bảng SPSS 47/53)', () => {
    // W = 2310.5 = tổng hạng của nhóm 47 phần tử, U = n1n2 + n1(n1+1)/2 − R1 = 1308.5 → U SPSS = 1182.5
    const r = mannWhitney([1, 2], [3, 4, 5]);
    expect(r.W).toBe(3);
    expect(r.U).toBe(0);
  });
  it('Wilcoxon dấu hạng (bỏ hiệu bằng 0)', () => {
    const r = wilcoxon([10, 12, 9, 15, 11, 14, 8, 13], [12, 15, 9, 18, 10, 17, 12, 16]);
    expect(r.n).toBe(7);
    expect(r.Tcong).toBe(1);
    expect(r.Ttru).toBe(27);
    expect(r.z).toBeCloseTo(-2.237724, 5);
    expect(r.p2).toBeCloseTo(0.025239, 5);
  });
  it('Kruskal–Wallis (hiệu chỉnh trùng hạng)', () => {
    const r = kruskal([[1, 2, 3, 4, 10], [2, 3, 3, 4, 5], [5, 6, 8, 9, 12]]);
    expect(r.hangTB).toEqual([6, 5.9, 12.1]);
    expect(r.H).toBeCloseTo(6.384810, 5);
    expect(r.df).toBe(2);
    expect(r.p).toBeCloseTo(0.041073, 5);
  });
});
