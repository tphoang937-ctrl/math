/** Tương quan và hồi quy tuyến tính đơn (lib/hoi-quy.ts); số đối chiếu scipy.stats.linregress. */
import { describe, expect, it } from 'vitest';
import { hoiQuy, duBao, kiemDinhR, sseDuong } from '../../../src/components/tuong-tac/thong-ke/lib/hoi-quy';

const x = [1, 2, 3, 4, 5, 6, 7, 8];
const y = [52, 55, 61, 60, 68, 70, 75, 79];

describe('hồi quy tuyến tính đơn', () => {
  const m = hoiQuy(x, y);
  it('tổng bình phương, hệ số, tương quan', () => {
    expect(m.n).toBe(8);
    expect(m.Sxx).toBeCloseTo(42, 10);
    expect(m.Syy).toBeCloseTo(640, 10);
    expect(m.Sxy).toBeCloseTo(162, 10);
    expect(m.b1).toBeCloseTo(3.857142857, 8);
    expect(m.b0).toBeCloseTo(47.642857143, 8);
    expect(m.r).toBeCloseTo(0.98809882386, 9);
    expect(m.r2).toBeCloseTo(0.97633928571, 9);
    expect(m.r2hc).toBeCloseTo(0.97239583333, 9);
  });
  it('phân tích phương sai và sai số chuẩn', () => {
    expect(m.SSR).toBeCloseTo(624.857142857, 7);
    expect(m.SSE).toBeCloseTo(15.142857143, 7);
    expect(m.df).toBe(6);
    expect(m.mse).toBeCloseTo(2.523809524, 8);
    expect(m.s).toBeCloseTo(1.58865022, 7);
    expect(m.F).toBeCloseTo(247.5849057, 5);
    expect(m.pF).toBeCloseTo(4.1766213e-6, 11);
    expect(m.seB1).toBeCloseTo(0.245134051, 8);
    expect(m.seB0).toBeCloseTo(1.237866279, 8);
    expect(m.tB1).toBeCloseTo(15.73483097, 6);
    expect(m.tB0).toBeCloseTo(38.48788673, 6);
    expect(m.pB1).toBeCloseTo(m.pF, 12);
    expect(m.tB1 ** 2).toBeCloseTo(m.F, 6);
  });
  it('khoảng tin cậy 95% của hệ số', () => {
    expect(m.ciB1[0]).toBeCloseTo(3.25732144, 6);
    expect(m.ciB1[1]).toBeCloseTo(4.45696427, 6);
    expect(m.ciB0[0]).toBeCloseTo(44.61390747, 6);
    expect(m.ciB0[1]).toBeCloseTo(50.67180681, 6);
  });
  it('dự báo: khoảng tin cậy cho trung bình hẹp hơn khoảng dự báo một giá trị', () => {
    const d = duBao(m, 6.5);
    expect(d.yhat).toBeCloseTo(72.714285714, 8);
    expect(d.ciDuoi).toBeCloseTo(70.8900001, 6);
    expect(d.ciTren).toBeCloseTo(74.5385713, 6);
    expect(d.piDuoi).toBeCloseTo(68.4202179, 6);
    expect(d.piTren).toBeCloseTo(77.0083536, 6);
  });
  it('kiểm định hệ số tương quan trùng với kiểm định hệ số góc', () => {
    const k = kiemDinhR(m.r, 8);
    expect(k.df).toBe(6);
    expect(k.t).toBeCloseTo(m.tB1, 8);
    expect(k.p).toBeCloseTo(m.pB1, 12);
  });
  it('SSE của một đường thẳng bất kỳ không nhỏ hơn SSE của đường bình phương nhỏ nhất', () => {
    expect(sseDuong(x, y, m.b0, m.b1)).toBeCloseTo(m.SSE, 8);
    expect(sseDuong(x, y, 48, 3.8)).toBeGreaterThan(m.SSE);
    expect(sseDuong(x, y, 50, 3)).toBeCloseTo([52, 55, 61, 60, 68, 70, 75, 79].reduce((s, v, i) => s + (v - 50 - 3 * (i + 1)) ** 2, 0), 10);
  });
});
