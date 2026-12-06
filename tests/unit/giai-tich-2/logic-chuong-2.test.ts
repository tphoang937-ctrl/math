/**
 * Test cho logic minh hoạ chương 2 của Giải tích 2 (viết trước mã):
 * đạo hàm riêng số, gradient, đạo hàm theo hướng, sai số xấp xỉ tuyến tính, ma trận Hesse,
 * xấp xỉ Taylor, phân loại điểm dừng, chiếu điểm lên đường mức (hàm ẩn), đạo hàm dọc đường cong.
 */
import { describe, expect, it } from 'vitest';
import { bienDichHam2 } from '../../../src/components/tuong-tac/giai-tich-2/lib/mat-cong';
import {
  daoHamRiengSo,
  gradientSo,
  daoHamTheoHuongSo,
  saiSoTuyenTinhMax,
  hessianSo,
  taylor,
  phanLoaiDiemDung,
  chieuLenDuongMuc,
  heSoGocHamAn,
  daoHamDocDuong,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/vi-phan';

describe('đạo hàm riêng và gradient bằng sai phân trung tâm', () => {
  const f = bienDichHam2('x^2*y');
  it('f = x²y tại (1, 2): f_x = 4, f_y = 1', () => {
    expect(daoHamRiengSo(f, [1, 2], 0)).toBeCloseTo(4, 6);
    expect(daoHamRiengSo(f, [1, 2], 1)).toBeCloseTo(1, 6);
  });
  it('gradient của x² + 3y² tại (1, 1) là (2, 6)', () => {
    const g = gradientSo(bienDichHam2('x^2 + 3*y^2'), [1, 1]);
    expect(g[0]).toBeCloseTo(2, 6);
    expect(g[1]).toBeCloseTo(6, 6);
  });
  it('đạo hàm theo hướng u = (3, 4)/5 bằng ∇f · u = 6 (tự chuẩn hoá vectơ hướng)', () => {
    const h = bienDichHam2('x^2 + 3*y^2');
    expect(daoHamTheoHuongSo(h, [1, 1], [3, 4])).toBeCloseTo(6, 6);
  });
});

describe('sai số của xấp xỉ tuyến tính', () => {
  it('x² + y² tại (1, 1): sai số / ρ bằng ρ (→ 0, hàm khả vi)', () => {
    const f = bienDichHam2('x^2 + y^2');
    expect(saiSoTuyenTinhMax(f, [1, 1], [2, 2], 0.01)).toBeCloseTo(0.01, 8);
    expect(saiSoTuyenTinhMax(f, [1, 1], [2, 2], 0.001)).toBeCloseTo(0.001, 8);
  });
  it('xy/√(x² + y²) tại gốc với "gradient" (0, 0): tỉ số luôn là 1/2, không → 0 (không khả vi)', () => {
    const f = bienDichHam2('(x == 0 && y == 0) ? 0 : x*y/sqrt(x^2 + y^2)');
    expect(f(0, 0)).toBe(0);
    expect(saiSoTuyenTinhMax(f, [0, 0], [0, 0], 0.1)).toBeCloseTo(0.5, 3);
    expect(saiSoTuyenTinhMax(f, [0, 0], [0, 0], 1e-4)).toBeCloseTo(0.5, 3);
  });
});

describe('ma trận Hesse và xấp xỉ Taylor', () => {
  it('x³ + xy² tại (1, 2): f_xx = 6, f_xy = 4, f_yy = 2', () => {
    const H = hessianSo(bienDichHam2('x^3 + x*y^2'), [1, 2]);
    expect(H[0][0]).toBeCloseTo(6, 4);
    expect(H[0][1]).toBeCloseTo(4, 4);
    expect(H[1][0]).toBeCloseTo(4, 4);
    expect(H[1][1]).toBeCloseTo(2, 4);
  });
  it('Taylor của e^(x+y) tại gốc: bậc 1 tại (0,1; 0,1) là 1,2; bậc 2 là 1,22', () => {
    const f = bienDichHam2('exp(x + y)');
    expect(taylor(f, [0, 0], 1)(0.1, 0.1)).toBeCloseTo(1.2, 6);
    expect(taylor(f, [0, 0], 2)(0.1, 0.1)).toBeCloseTo(1.22, 5);
  });
});

describe('phân loại điểm dừng theo A = f_xx, B = f_xy, C = f_yy', () => {
  it('bốn trường hợp', () => {
    expect(phanLoaiDiemDung(2, 0, 2)).toBe('cuc-tieu');
    expect(phanLoaiDiemDung(-1, 0, -3)).toBe('cuc-dai');
    expect(phanLoaiDiemDung(1, 0, -1)).toBe('yen-ngua');
    expect(phanLoaiDiemDung(1, 2, 1)).toBe('yen-ngua');
    expect(phanLoaiDiemDung(1, 1, 1)).toBe('chua-ket-luan');
  });
});

describe('hàm ẩn: chiếu điểm lên đường F = 0 và hệ số góc tiếp tuyến', () => {
  const F = bienDichHam2('x^2 + y^2 - 1');
  it('chiếu (2, 0) và (1, 1) lên đường tròn đơn vị', () => {
    const a = chieuLenDuongMuc(F, [2, 0]);
    expect(a[0]).toBeCloseTo(1, 6);
    expect(a[1]).toBeCloseTo(0, 6);
    const b = chieuLenDuongMuc(F, [1, 1]);
    expect(b[0]).toBeCloseTo(Math.SQRT1_2, 6);
    expect(b[1]).toBeCloseTo(Math.SQRT1_2, 6);
  });
  it("y' = −F_x/F_y: tại (0,6; 0,8) bằng −0,75; tại (1, 0) không xác định", () => {
    expect(heSoGocHamAn(F, [0.6, 0.8])).toBeCloseTo(-0.75, 6);
    expect(Number.isFinite(heSoGocHamAn(F, [1, 0]))).toBe(false);
  });
});

describe('đạo hàm của hàm hợp dọc đường cong', () => {
  it('f = xy trên đường tròn (cos t, sin t): dz/dt tại t = 0 bằng 1, hai cách tính trùng nhau', () => {
    const f = bienDichHam2('x*y');
    const r = (t: number): [number, number] => [Math.cos(t), Math.sin(t)];
    const r1 = (t: number): [number, number] => [-Math.sin(t), Math.cos(t)];
    const k = daoHamDocDuong(f, r, r1, 0);
    expect(k.so).toBeCloseTo(1, 6);
    expect(k.congThuc).toBeCloseTo(1, 6);
    expect(k.thanhPhan[0]).toBeCloseTo(0, 6);
    expect(k.thanhPhan[1]).toBeCloseTo(1, 6);
    const k2 = daoHamDocDuong(f, r, r1, 0.7);
    expect(k2.so).toBeCloseTo(Math.cos(1.4), 6);
    expect(k2.congThuc).toBeCloseTo(Math.cos(1.4), 6);
  });
});
