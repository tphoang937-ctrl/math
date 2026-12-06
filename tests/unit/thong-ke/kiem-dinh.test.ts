/** Kiểm định một mẫu, p-value, lực kiểm định (src/components/tuong-tac/thong-ke/lib/kiem-dinh.ts); đối chiếu scipy và bảng SPSS. */
import { describe, expect, it } from 'vitest';
import { pValue, motPhiaTuHaiPhia, tMotMau, zTiLe, nhiThucChinhXac, lucKiemDinhZ, giaTriToiHan } from '../../../src/components/tuong-tac/thong-ke/lib/kiem-dinh';

describe('p-value và miền bác bỏ', () => {
  it('ba kiểu đối thuyết', () => {
    expect(pValue(1.846235, 'hai', 't', 99)).toBeCloseTo(0.0678458, 6);
    expect(pValue(1.846235, 'phai', 't', 99)).toBeCloseTo(0.0339229, 6);
    expect(pValue(1.846235, 'trai', 't', 99)).toBeCloseTo(0.9660771, 6);
    expect(pValue(-1.959964, 'hai', 'z')).toBeCloseTo(0.05, 6);
  });
  it('giá trị tới hạn theo phía', () => {
    expect(giaTriToiHan(0.05, 'hai', 'z')).toBeCloseTo(1.959964, 5);
    expect(giaTriToiHan(0.05, 'phai', 'z')).toBeCloseTo(1.644854, 5);
    expect(giaTriToiHan(0.05, 'trai', 't', 99)).toBeCloseTo(-1.660391, 5);
  });
  it('đổi Sig. hai phía của SPSS sang một phía: chia đôi khi t đúng chiều, 1 − p/2 khi ngược chiều', () => {
    expect(motPhiaTuHaiPhia(0.058, 1.908, 'phai')).toBeCloseTo(0.029, 12);
    expect(motPhiaTuHaiPhia(0.058, 1.908, 'trai')).toBeCloseTo(0.971, 12);
    expect(motPhiaTuHaiPhia(0.026, -2.25, 'trai')).toBeCloseTo(0.013, 12);
  });
});

describe('One-Sample T Test', () => {
  it('khớp bảng SPSS thời gian chờ (Test Value = 40)', () => {
    const r = tMotMau({ xbar: 44.2, s: 22.749, n: 100, mu0: 40 });
    expect(r.se).toBeCloseTo(2.2749, 10);
    expect(r.md).toBeCloseTo(4.2, 12);
    expect(r.df).toBe(99);
    expect(r.t).toBeCloseTo(1.846235, 5);
    expect(r.p2).toBeCloseTo(0.0678458, 6);
    expect(r.ciDuoi).toBeCloseTo(-0.3139, 3);
    expect(r.ciTren).toBeCloseTo(8.7139, 3);
  });
  it('vòng đệm (một phía) và thời gian ngủ', () => {
    const a = tMotMau({ xbar: 20.01933, s: 0.12153, n: 144, mu0: 20 });
    expect(a.t).toBeCloseTo(1.90866, 4);
    expect(a.p2).toBeCloseTo(0.058309, 5);
    expect(a.pPhai).toBeCloseTo(0.0291545, 5);
    const b = tMotMau({ xbar: 410.233, s: 47.543, n: 120, mu0: 420 });
    expect(b.t).toBeCloseTo(-2.250429, 5);
    expect(b.pTrai).toBeCloseTo(0.0131293, 6);
  });
});

describe('kiểm định tỉ lệ', () => {
  it('xấp xỉ chuẩn', () => {
    const r = zTiLe({ k: 260, n: 400, p0: 0.7 });
    expect(r.phat).toBeCloseTo(0.65, 12);
    expect(r.se0).toBeCloseTo(0.0229129, 6);
    expect(r.z).toBeCloseTo(-2.182179, 5);
    expect(r.pTrai).toBeCloseTo(0.0145482, 6);
  });
  it('nhị thức chính xác (Exact Sig. của Binomial Test)', () => {
    expect(nhiThucChinhXac(260, 400, 0.7, 'trai')).toBeCloseTo(0.0176677, 6);
    expect(nhiThucChinhXac(260, 400, 0.7, 'phai')).toBeCloseTo(0.986468, 5);
  });
});

describe('lực kiểm định', () => {
  it('kiểm định z: hiệu thật 5 giây, SE 2,2749', () => {
    expect(lucKiemDinhZ(5 / 2.2749, 0.05, 'hai')).toBeCloseTo(0.59405, 4);
    expect(lucKiemDinhZ(5 / 2.2749, 0.05, 'phai')).toBeCloseTo(0.70988, 4);
    expect(lucKiemDinhZ(0, 0.05, 'hai')).toBeCloseTo(0.05, 8);
  });
});

describe('ghi p-value', () => {
  it('rất nhỏ thì ghi < 0,0001', async () => {
    const { ghiP } = await import('../../../src/components/tuong-tac/thong-ke/lib/kiem-dinh');
    expect(ghiP(0.03681)).toBe('p-value = 0,0368');
    expect(ghiP(2.7e-5)).toBe('p-value < 0,0001');
  });
});
