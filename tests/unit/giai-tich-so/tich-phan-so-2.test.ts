/**
 * Chương 5, phần đạo hàm số, Richardson/Romberg và cầu phương Gauss. Viết trước mã;
 * đối chiếu giá trị tính tay, đạo hàm/tích phân đúng và bậc hội tụ.
 */
import { describe, expect, it } from 'vitest';
import {
  lamTron,
  saiPhanTien3,
  saiPhanTrungTam5,
  hToiUu,
  richardson,
  soChuSoDung,
  bangRomberg,
  trongSoNoiSuy,
  bacChinhXac,
  nutGauss,
  tichPhanThamChieu,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/tich-phan-so';

describe('làm tròn t chữ số có nghĩa', () => {
  it('3,14159 → 3,14; −1234,5 → −1200; 0 → 0', () => {
    expect(lamTron(3.14159, 3)).toBeCloseTo(3.14, 14);
    expect(lamTron(-1234.5, 2)).toBe(-1200);
    expect(lamTron(0, 5)).toBe(0);
  });
});

describe('sai phân bậc cao', () => {
  it('sai phân tiến ba điểm (−3f₀ + 4f₁ − f₂)/(2h) có bậc 2', () => {
    const e = (h: number) => Math.abs(saiPhanTien3(Math.exp, 0, h) - 1);
    expect(Math.log2(e(0.02) / e(0.01))).toBeCloseTo(2, 1);
    // tính tay: f = x², x = 1, h = 0,5: (−3·1 + 4·2,25 − 4)/1 = 2 (đúng tuyệt đối cho bậc hai)
    expect(saiPhanTien3((x) => x * x, 1, 0.5)).toBeCloseTo(2, 14);
  });
  it('sai phân trung tâm năm điểm có bậc 4', () => {
    const e = (h: number) => Math.abs(saiPhanTrungTam5(Math.sin, 1, h) - Math.cos(1));
    expect(Math.log2(e(0.2) / e(0.1))).toBeCloseTo(4, 1);
  });
});

describe('bước h tối ưu khi có sai số làm tròn ε', () => {
  it('sai phân tiến: h* = 2√(ε/M₂); trung tâm: h* = ∛(3ε/M₃)', () => {
    expect(hToiUu('tien', 1e-16, 1)).toBeCloseTo(2e-8, 20);
    expect(hToiUu('trung-tam', 1e-16, 1)).toBeCloseTo(Math.cbrt(3e-16), 18);
  });
});

describe('ngoại suy Richardson', () => {
  it('khử số hạng h² của sai phân trung tâm: e^x tại 0, h = 0,1 và 0,05', () => {
    const D = (h: number) => (Math.exp(h) - Math.exp(-h)) / (2 * h);
    const R = richardson(D(0.1), D(0.05), 2);
    expect(Math.abs(D(0.05) - 1)).toBeGreaterThan(1e-4);
    expect(Math.abs(R - 1)).toBeLessThan(1e-6);
    expect(Math.abs(D(0.05) - 1) / Math.abs(R - 1)).toBeGreaterThan(1000);
  });
  it('Richardson p = 2 trên hai giá trị hình thang chính là Simpson', () => {
    const T1 = 0.5 * (1 + Math.E);
    const T2 = 0.25 * (1 + 2 * Math.exp(0.5) + Math.E);
    const S = (0.5 / 3) * (1 + 4 * Math.exp(0.5) + Math.E);
    expect(richardson(T1, T2, 2)).toBeCloseTo(S, 14);
  });
});

describe('số chữ số đúng', () => {
  it('3,14 so với π: 3; bằng nhau: 16; 1,5 so với 1: 0', () => {
    expect(soChuSoDung(3.14, Math.PI)).toBe(3);
    expect(soChuSoDung(2, 2)).toBe(16);
    expect(soChuSoDung(1.5, 1)).toBe(0);
  });
  it('bảng Romberg ∫₀¹ eˣ: R[4][4] đúng ít nhất 12 chữ số', () => {
    const R = bangRomberg(Math.exp, 0, 1, 5);
    expect(soChuSoDung(R[4]![4]!, Math.E - 1)).toBeGreaterThanOrEqual(12);
  });
});

describe('trọng số nội suy và độ chính xác đại số trên [−1; 1]', () => {
  it('nút ±1 → trọng số 1; 1 (hình thang); bậc chính xác 1', () => {
    const w = trongSoNoiSuy([-1, 1]);
    expect(w[0]).toBeCloseTo(1, 13);
    expect(w[1]).toBeCloseTo(1, 13);
    expect(bacChinhXac([-1, 1], w)).toBe(1);
  });
  it('nút −1; 0; 1 → 1/3; 4/3; 1/3 (Simpson); bậc chính xác 3', () => {
    const w = trongSoNoiSuy([-1, 0, 1]);
    expect(w[0]).toBeCloseTo(1 / 3, 13);
    expect(w[1]).toBeCloseTo(4 / 3, 13);
    expect(w[2]).toBeCloseTo(1 / 3, 13);
    expect(bacChinhXac([-1, 0, 1], w)).toBe(3);
  });
  it('nút −1; 1/3 → trọng số 1/2; 3/2 (Radau), bậc chính xác 2', () => {
    const w = trongSoNoiSuy([-1, 1 / 3]);
    expect(w[0]).toBeCloseTo(0.5, 13);
    expect(w[1]).toBeCloseTo(1.5, 13);
    expect(bacChinhXac([-1, 1 / 3], w)).toBe(2);
  });
  it('hai nút bất kỳ (−0,5; 0,8) chỉ có bậc 1', () => {
    expect(bacChinhXac([-0.5, 0.8], trongSoNoiSuy([-0.5, 0.8]))).toBe(1);
  });
  it('Gauss–Legendre n điểm có bậc chính xác 2n − 1 (n = 1, …, 5)', () => {
    for (let n = 1; n <= 5; n++) {
      const { x, w } = nutGauss(n);
      expect(bacChinhXac(x, w)).toBe(2 * n - 1);
      const w2 = trongSoNoiSuy(x);
      w2.forEach((v, i) => expect(v).toBeCloseTo(w[i]!, 12));
    }
  });
});

describe('tích phân tham chiếu', () => {
  it('∫₀¹ eˣ và ∫₀^π sin x đúng tới 13 chữ số', () => {
    expect(tichPhanThamChieu(Math.exp, 0, 1)).toBeCloseTo(Math.E - 1, 13);
    expect(tichPhanThamChieu(Math.sin, 0, Math.PI)).toBeCloseTo(2, 13);
  });
});
