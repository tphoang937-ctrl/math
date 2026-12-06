/** Đạo hàm số và tích phân số (chương 5 Giải tích số). Viết trước mã; đối chiếu tích phân đúng và tính tay. */
import { describe, expect, it } from 'vitest';
import {
  hinhThang,
  simpson,
  simpson38,
  hinhThangBang,
  simpsonBang,
  bangRomberg,
  gaussLegendre,
  nutGauss,
  saiPhanTien,
  saiPhanTrungTam,
  saiPhanCapHai,
  bacHoiTu,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/tich-phan-so';

const sq = (x: number) => x * x;

describe('công thức hình thang', () => {
  it('∫₀¹ x² với n = 1 là 0,5; n = 2 là 0,375', () => {
    expect(hinhThang(sq, 0, 1, 1)).toBeCloseTo(0.5, 14);
    expect(hinhThang(sq, 0, 1, 2)).toBeCloseTo(0.375, 14);
  });
  it('∫₀^π sin x với n = 4 ≈ 1,896119', () => {
    expect(hinhThang(Math.sin, 0, Math.PI, 4)).toBeCloseTo(1.896119, 6);
  });
  it('đúng cho hàm bậc nhất', () => {
    expect(hinhThang((x) => 3 * x - 1, -1, 2, 3)).toBeCloseTo(1.5, 13);
  });
  it('sai số giảm 4 lần khi gấp đôi n (bậc 2)', () => {
    const e = (n: number) => Math.abs(hinhThang(Math.exp, 0, 1, n) - (Math.E - 1));
    expect(e(8) / e(16)).toBeCloseTo(4, 1);
  });
});

describe('công thức Simpson', () => {
  it('∫₀^π sin x với n = 4 ≈ 2,004560', () => {
    expect(simpson(Math.sin, 0, Math.PI, 4)).toBeCloseTo(2.00456, 5);
  });
  it('đúng cho đa thức bậc ba', () => {
    expect(simpson((x) => x ** 3 - 2 * x * x + 1, 0, 2, 2)).toBeCloseTo(4 - 16 / 3 + 2, 13);
  });
  it('sai số giảm 16 lần khi gấp đôi n (bậc 4)', () => {
    const e = (n: number) => Math.abs(simpson(Math.exp, 0, 1, n) - (Math.E - 1));
    expect(e(4) / e(8)).toBeCloseTo(16, 0);
  });
  it('n lẻ thì báo lỗi', () => {
    expect(() => simpson(sq, 0, 1, 3)).toThrow();
  });
  it('Simpson 3/8 đúng cho bậc ba, n chia hết cho 3', () => {
    expect(simpson38((x) => x ** 3, 0, 3, 3)).toBeCloseTo(81 / 4, 13);
    expect(() => simpson38(sq, 0, 1, 4)).toThrow();
  });
});

describe('tích phân hàm cho bằng bảng', () => {
  it('hình thang và Simpson với bước h', () => {
    const ys = [0, 1, 4, 9, 16];
    expect(hinhThangBang(ys, 1)).toBeCloseTo(22, 13);
    expect(simpsonBang(ys, 1)).toBeCloseTo(64 / 3, 13);
  });
});

describe('Romberg', () => {
  it('cột thứ hai trùng Simpson; ∫₀¹ eˣ chính xác tới 1e-12 sau 5 hàng', () => {
    const R = bangRomberg(Math.exp, 0, 1, 5);
    expect(R).toHaveLength(5);
    expect(R[1]![1]).toBeCloseTo(simpson(Math.exp, 0, 1, 2), 14);
    expect(Math.abs(R[4]![4]! - (Math.E - 1))).toBeLessThan(1e-12);
  });
  it('hàng đầu là hình thang n = 1, 2, 4, …', () => {
    const R = bangRomberg(Math.sin, 0, Math.PI, 3);
    expect(R[2]![0]).toBeCloseTo(hinhThang(Math.sin, 0, Math.PI, 4), 14);
  });
});

describe('cầu phương Gauss–Legendre', () => {
  it('nút và trọng số 2 điểm: ±1/√3, trọng số 1', () => {
    const { x, w } = nutGauss(2);
    expect(x[0]).toBeCloseTo(-1 / Math.sqrt(3), 14);
    expect(w[0]).toBeCloseTo(1, 14);
  });
  it('3 điểm: 0, ±√0,6; trọng số 8/9, 5/9', () => {
    const { x, w } = nutGauss(3);
    expect(x[2]).toBeCloseTo(Math.sqrt(0.6), 14);
    expect(w[1]).toBeCloseTo(8 / 9, 14);
    expect(w[0]).toBeCloseTo(5 / 9, 14);
  });
  it('n điểm đúng tới bậc 2n − 1, sai ở bậc 2n', () => {
    expect(gaussLegendre((x) => x ** 3 + x * x, -1, 1, 2)).toBeCloseTo(2 / 3, 14);
    expect(gaussLegendre((x) => x ** 4, -1, 1, 2)).toBeCloseTo(2 / 9, 14);
    expect(gaussLegendre((x) => x ** 5 + x ** 4, -1, 1, 3)).toBeCloseTo(0.4, 14);
    expect(gaussLegendre((x) => x ** 6, -1, 1, 3)).toBeCloseTo(0.24, 14);
    expect(gaussLegendre((x) => x ** 9, 0, 1, 5)).toBeCloseTo(0.1, 13);
  });
  it('đổi biến về [a; b]: ∫₀¹ eˣ với 3 điểm sai số cỡ 1e-6', () => {
    const e = Math.abs(gaussLegendre(Math.exp, 0, 1, 3) - (Math.E - 1));
    expect(e).toBeLessThan(1e-5);
    expect(e).toBeGreaterThan(1e-8);
  });
});

describe('đạo hàm số', () => {
  it('sai phân tiến, trung tâm, cấp hai của eˣ tại 0 với h = 0,1', () => {
    expect(saiPhanTien(Math.exp, 0, 0.1)).toBeCloseTo(1.051709, 6);
    expect(saiPhanTrungTam(Math.exp, 0, 0.1)).toBeCloseTo(1.001668, 6);
    expect(saiPhanCapHai(Math.exp, 0, 0.1)).toBeCloseTo(1.000834, 6);
  });
  it('ước lượng bậc hội tụ từ hai sai số', () => {
    expect(bacHoiTu(1e-2, 2.5e-3)).toBeCloseTo(2, 12);
    const e1 = Math.abs(saiPhanTien(Math.sin, 1, 0.01) - Math.cos(1));
    const e2 = Math.abs(saiPhanTien(Math.sin, 1, 0.005) - Math.cos(1));
    expect(bacHoiTu(e1, e2)).toBeCloseTo(1, 1);
  });
});
