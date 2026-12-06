/** Test logic minh hoạ chương 5 (tích phân) của Giải tích 1 – viết trước mã. */
import { describe, expect, it } from 'vitest';
import { compileFn } from '../../../src/lib/expr';
import {
  tichPhanSo,
  NGUYEN_HAM_MAU,
  DOI_BIEN_MAU,
  tongDarboux,
  giaTriTrungBinhTP,
  DARBOUX_MAU,
  TICH_LUY_MAU,
  bangTichLuy,
  tongDia,
  theTichTronXoay,
  doDaiGapKhuc,
  TRON_XOAY_MAU,
  SUY_RONG_MAU,
  giaTriSuyRong,
} from '../../../src/components/tuong-tac/giai-tich-1/lib/tich-phan';

const daoHam = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

describe('tichPhanSo', () => {
  it('∫₀¹ x² = 1/3, ∫₀^π sin = 2, đổi cận thì đổi dấu', () => {
    expect(tichPhanSo((x) => x * x, 0, 1)).toBeCloseTo(1 / 3, 10);
    expect(tichPhanSo(Math.sin, 0, Math.PI)).toBeCloseTo(2, 9);
    expect(tichPhanSo(Math.sin, Math.PI, 0)).toBeCloseTo(-2, 9);
    expect(tichPhanSo(Math.sin, 1, 1)).toBe(0);
  });
});

describe('NGUYEN_HAM_MAU', () => {
  it('mỗi mẫu: F′ = f tại nhiều điểm trên mọi khoảng xác định', () => {
    for (const m of NGUYEN_HAM_MAU) {
      const f = compileFn(m.f);
      const F = compileFn(m.F!);
      for (const [lo, hi] of m.khoang) {
        const a = Math.max(lo, m.view.x[0]);
        const b = Math.min(hi, m.view.x[1]);
        for (let i = 1; i < 10; i++) {
          const x = a + ((b - a) * i) / 10;
          expect(daoHam(F, x), `${m.id} tại ${x}`).toBeCloseTo(f(x), 5);
        }
      }
    }
  });
  it('mẫu 1/x có hai khoảng xác định rời nhau', () => {
    const m = NGUYEN_HAM_MAU.find((p) => p.id === 'nghich-dao')!;
    expect(m.khoang.length).toBe(2);
  });
});

describe('DOI_BIEN_MAU', () => {
  it('h(t) = f(g(t))·g′(t) và hai tích phân bằng nhau', () => {
    for (const m of DOI_BIEN_MAU) {
      const h = compileFn(m.h);
      const f = compileFn(m.f);
      const g = compileFn(m.g);
      for (let i = 1; i < 8; i++) {
        const t = m.alpha + ((m.betaMax - m.alpha) * i) / 8;
        expect(h(t), `${m.id} tại ${t}`).toBeCloseTo(f(g(t)) * daoHam(g, t), 5);
      }
      const beta = m.beta;
      const trai = tichPhanSo(h, m.alpha, beta);
      const phai = tichPhanSo(f, g(m.alpha), g(beta));
      expect(trai).toBeCloseTo(phai, 8);
      if (m.giaTri !== undefined) expect(trai).toBeCloseTo(m.giaTri, 8);
    }
  });
  it('mẫu cos(t²): β = √(π/2) cho đúng 1', () => {
    const m = DOI_BIEN_MAU.find((p) => p.id === 'cos-t2')!;
    expect(tichPhanSo(compileFn(m.h), 0, Math.sqrt(Math.PI / 2))).toBeCloseTo(1, 9);
  });
});

describe('tongDarboux', () => {
  it('x² trên [0; 1], n = 4: L = 14/64, U = 30/64', () => {
    const r = tongDarboux((x) => x * x, 0, 1, 4);
    expect(r.duoi).toBeCloseTo(14 / 64, 10);
    expect(r.tren).toBeCloseTo(30 / 64, 10);
    expect(r.hieu).toBeCloseTo(16 / 64, 10);
    expect(r.doan.length).toBe(4);
    expect(r.doan[1]).toMatchObject({ x0: 0.25, x1: 0.5 });
    expect(r.doan[1]!.m).toBeCloseTo(1 / 16, 10);
    expect(r.doan[1]!.M).toBeCloseTo(1 / 4, 10);
  });
  it('sin trên [0; π], n = 2: L = 0, U = π (sup đạt ở đầu mút chung)', () => {
    const r = tongDarboux(Math.sin, 0, Math.PI, 2);
    expect(r.duoi).toBeCloseTo(0, 10);
    expect(r.tren).toBeCloseTo(Math.PI, 10);
  });
  it('cực đại nằm trong đoạn con vẫn được tìm đúng', () => {
    const r = tongDarboux((x) => -((x - 0.3) ** 2), 0, 1, 1);
    expect(r.tren).toBeCloseTo(0, 6);
    expect(r.duoi).toBeCloseTo(-0.49, 10);
  });
  it('hàm bậc thang nhảy tại 1 trên [0; 2]: U − L = 2/n khi n lẻ', () => {
    const f = (x: number) => (x < 1 ? 0.5 : 1.5);
    expect(tongDarboux(f, 0, 2, 5).hieu).toBeCloseTo(2 / 5, 10);
    expect(tongDarboux(f, 0, 2, 25).hieu).toBeCloseTo(2 / 25, 10);
  });
  it('L ≤ I ≤ U và U − L giảm về 0 với mọi mẫu', () => {
    for (const m of DARBOUX_MAU) {
      const f = compileFn(m.f);
      const I = tichPhanSo(f, m.a, m.b, 20000);
      const r8 = tongDarboux(f, m.a, m.b, 8);
      const r64 = tongDarboux(f, m.a, m.b, 64);
      expect(r8.duoi).toBeLessThanOrEqual(I + 1e-9);
      expect(r8.tren).toBeGreaterThanOrEqual(I - 1e-9);
      expect(r64.hieu).toBeLessThan(r8.hieu);
      expect(m.tichPhan, m.id).toBeCloseTo(I, m.id === 'nhay' ? 3 : 6);
    }
  });
});

describe('giaTriTrungBinhTP', () => {
  it('x² trên [0; 3]: μ = 3, c = √3', () => {
    const r = giaTriTrungBinhTP((x) => x * x, 0, 3);
    expect(r.mu).toBeCloseTo(3, 9);
    expect(r.c.length).toBe(1);
    expect(r.c[0]).toBeCloseTo(Math.sqrt(3), 6);
  });
  it('sin trên [0; π]: μ = 2/π, hai điểm c đối xứng qua π/2', () => {
    const r = giaTriTrungBinhTP(Math.sin, 0, Math.PI);
    expect(r.mu).toBeCloseTo(2 / Math.PI, 9);
    expect(r.c.length).toBe(2);
    expect(r.c[0]! + r.c[1]!).toBeCloseTo(Math.PI, 6);
    expect(Math.sin(r.c[0]!)).toBeCloseTo(2 / Math.PI, 6);
  });
});

describe('TICH_LUY_MAU và bangTichLuy', () => {
  it('bảng F(x) = ∫ₐˣ f khớp nguyên hàm đúng của mẫu', () => {
    for (const m of TICH_LUY_MAU.filter((x) => x.F)) {
      const f = compileFn(m.f);
      const F = compileFn(m.F!);
      const bang = bangTichLuy(f, m.a, m.view.x[1], 400);
      expect(bang[0]).toEqual([m.a, 0]);
      for (const [x, v] of bang.filter((_, i) => i % 50 === 0)) {
        expect(v, `${m.id} tại ${x}`).toBeCloseTo(F(x) - F(m.a), 6);
      }
    }
  });
  it('mật độ chuẩn: F(0) = 0,5 và F(1,96) ≈ 0,975', () => {
    const m = TICH_LUY_MAU.find((p) => p.id === 'chuan')!;
    const f = compileFn(m.f);
    expect(tichPhanSo(f, m.a, 0)).toBeCloseTo(0.5, 4);
    expect(tichPhanSo(f, m.a, 1.96)).toBeCloseTo(0.975, 3);
  });
});

describe('thể tích tròn xoay và độ dài cung', () => {
  it('√x trên [0; 4]: V = 8π; tổng đĩa điểm giữa n = 4 bằng đúng 8π (f² tuyến tính)', () => {
    const f = Math.sqrt;
    expect(theTichTronXoay(f, 0, 4)).toBeCloseTo(8 * Math.PI, 8);
    expect(tongDia(f, 0, 4, 4)).toBeCloseTo(8 * Math.PI, 10);
  });
  it('sin trên [0; π]: V = π²/2; tổng đĩa hội tụ', () => {
    const V = (Math.PI * Math.PI) / 2;
    expect(theTichTronXoay(Math.sin, 0, Math.PI)).toBeCloseTo(V, 8);
    expect(Math.abs(tongDia(Math.sin, 0, Math.PI, 64) - V)).toBeLessThan(Math.abs(tongDia(Math.sin, 0, Math.PI, 4) - V) + 1e-12);
  });
  it('độ dài gấp khúc: đường thẳng thì đúng ngay; x² trên [0; 1] → (2√5 + arsinh 2)/4', () => {
    expect(doDaiGapKhuc((x) => 2 * x, 0, 3, 1)).toBeCloseTo(3 * Math.sqrt(5), 12);
    const L = (2 * Math.sqrt(5) + Math.asinh(2)) / 4;
    expect(doDaiGapKhuc((x) => x * x, 0, 1, 20000)).toBeCloseTo(L, 7);
    expect(doDaiGapKhuc((x) => x * x, 0, 1, 4)).toBeLessThan(L);
  });
  it('giá trị chính xác ghi trong mẫu khớp tính số', () => {
    for (const m of TRON_XOAY_MAU) {
      const f = compileFn(m.f);
      const so = m.loai === 'the-tich' ? theTichTronXoay(f, m.a, m.b) : doDaiGapKhuc(f, m.a, m.b, 40000);
      expect(so, m.id).toBeCloseTo(m.chinhXac, 6);
    }
  });
});

describe('tích phân suy rộng', () => {
  const p1 = SUY_RONG_MAU.find((m) => m.id === 'p-loai-1')!;
  const p2 = SUY_RONG_MAU.find((m) => m.id === 'p-loai-2')!;
  it('loại 1, ∫₁ᵇ dx/x²: I(100) = 0,99, hội tụ về 1', () => {
    const r = giaTriSuyRong(p1, 100, 2);
    expect(r.giaTri).toBeCloseTo(0.99, 12);
    expect(r.hoiTu).toBe(true);
    expect(r.gioiHan).toBeCloseTo(1, 12);
  });
  it('loại 1, p = 1: I(b) = ln b, phân kỳ; p = 0,5 cũng phân kỳ', () => {
    const r = giaTriSuyRong(p1, 1000, 1);
    expect(r.giaTri).toBeCloseTo(Math.log(1000), 12);
    expect(r.hoiTu).toBe(false);
    expect(giaTriSuyRong(p1, 1000, 0.5).hoiTu).toBe(false);
  });
  it('loại 2, ∫_ε¹ dx/√x với ε = 0,01: 1,8, hội tụ về 2; p = 1 và p = 2 phân kỳ', () => {
    const r = giaTriSuyRong(p2, 0.01, 0.5);
    expect(r.giaTri).toBeCloseTo(1.8, 12);
    expect(r.hoiTu).toBe(true);
    expect(r.gioiHan).toBeCloseTo(2, 12);
    expect(giaTriSuyRong(p2, 0.01, 1).hoiTu).toBe(false);
    expect(giaTriSuyRong(p2, 0.01, 2).hoiTu).toBe(false);
  });
  it('mẫu cố định: nguyên hàm khớp f, giới hạn khớp tích phân số với cận lớn', () => {
    for (const m of SUY_RONG_MAU.filter((x) => x.f)) {
      const f = compileFn(m.f!);
      const r = giaTriSuyRong(m, m.loai === 1 ? 50 : 0.5);
      const so = m.loai === 1 ? tichPhanSo(f, m.a, 50, 20000) : tichPhanSo(f, 0.5, m.b, 20000);
      expect(r.giaTri, m.id).toBeCloseTo(so, 7);
      expect(r.hoiTu).toBe(true);
    }
    const t = SUY_RONG_MAU.find((m) => m.id === 'arctan')!;
    expect(giaTriSuyRong(t, 1e9).giaTri).toBeCloseTo(Math.PI / 20, 8);
    expect(giaTriSuyRong(t, 1).gioiHan).toBeCloseTo(Math.PI / 20, 12);
  });
});
