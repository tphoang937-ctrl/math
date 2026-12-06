/** Test thuật toán giải gần đúng phương trình vi phân thường (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  bacHoiTuODE,
  eulerAnTuyenTinh,
  eulerCaiTien,
  eulerCaiTienLap,
  eulerHe,
  eulerHien,
  nhanOnDinhEulerAn,
  nhanOnDinhEulerHien,
  nhanOnDinhRK4,
  onDinhTuyenTinh,
  rk2Heun,
  rk2TrungDiem,
  rk4,
  rk4He,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/ptvp';

describe('eulerHien & eulerCaiTien', () => {
  // y' = y, y(0) = 1 -> nghiệm đúng y(t) = e^t
  const f = (_t: number, y: number) => y;

  it('Euler hiện với y′ = y, y(0) = 1 cho yₙ = (1 + h)ⁿ', () => {
    const buoc = eulerHien(f, 0, 1, 0.2, 5);
    expect(buoc).toHaveLength(6);
    expect(buoc[0]).toEqual({ n: 0, t: 0, y: 1, f: 1 });
    expect(buoc[1]!.t).toBeCloseTo(0.2, 12);
    expect(buoc[1]!.y).toBeCloseTo(1.2, 12);
    expect(buoc[5]!.t).toBeCloseTo(1.0, 12);
    expect(buoc[5]!.y).toBeCloseTo(1.2 ** 5, 12);
  });

  it('Euler cải tiến (Heun) với y′ = y, y(0) = 1 cho yₙ = (1 + h + h²/2)ⁿ', () => {
    const buoc = eulerCaiTien(f, 0, 1, 0.2, 5);
    expect(buoc).toHaveLength(6);
    const nhan = 1 + 0.2 + 0.04 / 2;
    expect(buoc[1]!.y).toBeCloseTo(nhan, 12);
    expect(buoc[5]!.y).toBeCloseTo(nhan ** 5, 12);
    // Sai số tại t = 1 nhỏ hơn Euler hiện rõ rệt
    const errHeun = Math.abs(buoc[5]!.y - Math.E);
    const errEuler = Math.abs(1.2 ** 5 - Math.E);
    expect(errHeun).toBeLessThan(errEuler / 10);
  });

  it('Euler cải tiến lặp hiệu chỉnh 2 vòng khớp bài toán phân rã', () => {
    const phanRa = (_t: number, m: number) => (-2 / 15) * m;
    const buoc = eulerCaiTienLap(phanRa, 0, 10, 3, 3, 2);
    expect(buoc[3]!.y).toBeCloseTo(2.92754944, 7);
  });
});

describe('rk2 & rk4', () => {
  // y' = -2t*y^2, y(0) = 1 -> y(t) = 1 / (1 + t^2)
  const f = (t: number, y: number) => -2 * t * y * y;
  const exact = (t: number) => 1 / (1 + t * t);

  it('RK2 Heun và RK2 trung điểm đạt bậc 2 trên nghiệm phi tuyến', () => {
    const hs = [0.2, 0.1, 0.05, 0.025];
    const errHeun = hs.map((h) => {
      const N = Math.round(1 / h);
      return Math.abs(rk2Heun(f, 0, 1, h, N).at(-1)!.y - exact(1));
    });
    const errMid = hs.map((h) => {
      const N = Math.round(1 / h);
      return Math.abs(rk2TrungDiem(f, 0, 1, h, N).at(-1)!.y - exact(1));
    });
    expect(bacHoiTuODE(hs, errHeun)).toBeCloseTo(2, 0);
    expect(bacHoiTuODE(hs, errMid)).toBeCloseTo(2, 0);
  });

  it('RK4 cổ điển chính xác cao và đạt bậc 4 theo h', () => {
    const hs = [0.1, 0.05, 0.025, 0.0125];
    const errs = hs.map((h) => {
      const N = Math.round(1 / h);
      return Math.abs(rk4(f, 0, 1, h, N).at(-1)!.y - exact(1));
    });
    expect(errs[0]!).toBeLessThan(1e-6);
    const p = bacHoiTuODE(hs, errs);
    expect(p).toBeGreaterThan(3.9);
    expect(p).toBeLessThan(4.1);
  });

  it('bậc hội tụ của Euler hiện xấp xỉ 1', () => {
    const hs = [0.2, 0.1, 0.05, 0.025];
    const errs = hs.map((h) => {
      const N = Math.round(1 / h);
      return Math.abs(eulerHien(f, 0, 1, h, N).at(-1)!.y - exact(1));
    });
    const p = bacHoiTuODE(hs, errs);
    expect(p).toBeGreaterThan(0.9);
    expect(p).toBeLessThan(1.1);
  });
});

describe('ổn định tuyến tính và hệ PTVP', () => {
  it('hàm khuếch đại R(z) và miền ổn định thực của Euler hiện, Euler ẩn, RK4', () => {
    expect(nhanOnDinhEulerHien(-1.5)).toBeCloseTo(-0.5, 12);
    expect(onDinhTuyenTinh('euler-hien', -1.5)).toBe(true);
    expect(onDinhTuyenTinh('euler-hien', -2.1)).toBe(false);

    expect(nhanOnDinhEulerAn(-10)).toBeCloseTo(1 / 11, 12);
    expect(onDinhTuyenTinh('euler-an', -100)).toBe(true);

    expect(nhanOnDinhRK4(-2)).toBeCloseTo(1 - 2 + 2 - 4 / 3 + 2 / 3, 12);
    expect(onDinhTuyenTinh('rk4', -2.7)).toBe(true);
    expect(onDinhTuyenTinh('rk4', -2.9)).toBe(false);
  });

  it('eulerAnTuyenTinh ổn định khi h|λ| lớn với λ < 0', () => {
    const b = eulerAnTuyenTinh(-50, 0, 1, 0.1, 10);
    expect(b.at(-1)!.y).toBeGreaterThan(0);
    expect(b.at(-1)!.y).toBeLessThan(1e-5);
  });

  it('rk4He và eulerHe giải dao động điều hoà y″ = −y (hệ bậc 1)', () => {
    // u' = v, v' = -u, u(0) = 1, v(0) = 0 -> u(t) = cos(t), v(t) = -sin(t)
    const fSys = (_t: number, [u, v]: number[]) => [v!, -u!];
    const T = Math.PI;
    const N = 100;
    const h = T / N;
    const bRK4 = rk4He(fSys, 0, [1, 0], h, N);
    expect(bRK4.at(-1)!.y[0]).toBeCloseTo(-1, 7);
    expect(bRK4.at(-1)!.y[1]).toBeCloseTo(0, 7);

    // Euler hiện tăng biên độ (không bảo toàn năng lượng)
    const bEu = eulerHe(fSys, 0, [1, 0], h, N);
    const r2 = bEu.at(-1)!.y[0]! ** 2 + bEu.at(-1)!.y[1]! ** 2;
    expect(r2).toBeGreaterThan(1.05);
  });
});
