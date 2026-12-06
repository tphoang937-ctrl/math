/** Test cho logic minh hoạ chương 4 (đạo hàm) của Giải tích 1 — viết trước mã. */
import { describe, expect, it } from 'vitest';
import { compileFn } from '../../../src/lib/expr';
import {
  daoHamSo,
  viPhan,
  diemGiaTriTrungBinh,
  LOPITAL_MAU,
  diemDacBiet,
  TAYLOR_MAU,
  giaTriTaylor,
} from '../../../src/components/tuong-tac/giai-tich-1/lib/dao-ham';

describe('đạo hàm số', () => {
  it('khớp đạo hàm đúng của vài hàm', () => {
    expect(daoHamSo(Math.sin, 1)).toBeCloseTo(Math.cos(1), 8);
    expect(daoHamSo(Math.exp, 2)).toBeCloseTo(Math.exp(2), 7);
    expect(daoHamSo((x) => x ** 3, -2)).toBeCloseTo(12, 7);
  });
  it('đạo hàm cấp hai', () => {
    expect(daoHamSo((x) => x ** 3, 2, 2)).toBeCloseTo(12, 4);
    expect(daoHamSo(Math.sin, 0.5, 2)).toBeCloseTo(-Math.sin(0.5), 4);
  });
});

describe('vi phân và số gia', () => {
  it('y = x² tại 1: Δy = 2Δx + Δx², dy = 2Δx, sai số Δx²', () => {
    const r = viPhan((x) => x * x, 1, 0.1);
    expect(r.dy).toBeCloseTo(0.2, 10);
    expect(r.deltaY).toBeCloseTo(0.21, 10);
    expect(r.saiSo).toBeCloseTo(0.01, 10);
    expect(r.daoHam).toBeCloseTo(2, 8);
  });
  it('sai số chia Δx tiến về 0 khi Δx → 0', () => {
    const f = compileFn('sqrt(x)');
    const a = viPhan(f, 4, 0.1);
    const b = viPhan(f, 4, 0.001);
    expect(Math.abs(b.saiSo / 0.001)).toBeLessThan(Math.abs(a.saiSo / 0.1) / 50);
  });
});

describe('định lý Lagrange: điểm c', () => {
  it('x³ trên [0; 3]: f′(c) = 9 tại c = √3', () => {
    const cs = diemGiaTriTrungBinh((x) => x ** 3, 0, 3);
    expect(cs).toHaveLength(1);
    expect(cs[0]).toBeCloseTo(Math.sqrt(3), 6);
  });
  it('sin trên [0; 2π]: cát tuyến nằm ngang, hai điểm c = π/2 và 3π/2', () => {
    const cs = diemGiaTriTrungBinh(Math.sin, 0, 2 * Math.PI);
    expect(cs).toHaveLength(2);
    expect(cs[0]).toBeCloseTo(Math.PI / 2, 6);
    expect(cs[1]).toBeCloseTo((3 * Math.PI) / 2, 6);
  });
  it('mọi điểm c nằm trong khoảng mở (a; b)', () => {
    const cs = diemGiaTriTrungBinh((x) => x ** 4 - 2 * x * x, -2, 2.5);
    for (const c of cs) {
      expect(c).toBeGreaterThan(-2);
      expect(c).toBeLessThan(2.5);
      const k = ((2.5 ** 4 - 2 * 2.5 ** 2) - (16 - 8)) / 4.5;
      expect(daoHamSo((x) => x ** 4 - 2 * x * x, c)).toBeCloseTo(k, 5);
    }
  });
});

describe('mẫu L’Hôpital', () => {
  for (const m of LOPITAL_MAU) {
    it(`${m.id}: f/g và f′/g′ cùng tiến về giới hạn ghi trong mẫu`, () => {
      const f = compileFn(m.f);
      const g = compileFn(m.g);
      const x = m.a + (m.phia === 'trai' ? -1 : 1) * 1e-3;
      expect(f(m.a + 1e-12 * (m.phia === 'trai' ? -1 : 1))).toBeCloseTo(0, 5);
      expect(f(x) / g(x)).toBeCloseTo(m.gioiHan, 2);
      if (m.tiSoDaoHamCoGioiHan) {
        expect(daoHamSo(f, x) / daoHamSo(g, x)).toBeCloseTo(m.gioiHan, 2);
      }
    });
  }
  it('có ít nhất một phản ví dụ: f′/g′ không có giới hạn nhưng f/g có', () => {
    expect(LOPITAL_MAU.some((m) => !m.tiSoDaoHamCoGioiHan)).toBe(true);
  });
  it('có mẫu lấy từ đề cuối kỳ 2024–2025 câu 1b: (arctan x − x)/x³ → −1/3', () => {
    const m = LOPITAL_MAU.find((p) => p.id === 'ck24')!;
    expect(m.gioiHan).toBeCloseTo(-1 / 3, 12);
  });
});

describe('điểm đặc biệt khi khảo sát', () => {
  it('x³ − 3x: cực đại tại −1, cực tiểu tại 1, điểm uốn tại 0', () => {
    const r = diemDacBiet((x) => x ** 3 - 3 * x, -3, 3);
    expect(r.cucTri.map((p) => p.loai)).toEqual(['cuc-dai', 'cuc-tieu']);
    expect(r.cucTri[0]!.x).toBeCloseTo(-1, 6);
    expect(r.cucTri[1]!.x).toBeCloseTo(1, 6);
    expect(r.diemUon).toHaveLength(1);
    expect(r.diemUon[0]).toBeCloseTo(0, 5);
  });
  it('x⁴ có cực tiểu tại 0 nhưng không có điểm uốn', () => {
    const r = diemDacBiet((x) => x ** 4, -2, 2);
    expect(r.cucTri).toHaveLength(1);
    expect(r.cucTri[0]!.loai).toBe('cuc-tieu');
    expect(r.cucTri[0]!.x).toBeCloseTo(0, 3);
    expect(r.diemUon).toHaveLength(0);
  });
});

describe('đa thức Taylor', () => {
  for (const m of TAYLOR_MAU) {
    it(`${m.id}: hệ số khớp đạo hàm số và đa thức xấp xỉ tốt gần x₀`, () => {
      const f = compileFn(m.f);
      expect(m.heSo(0)).toBeCloseTo(f(m.x0), 10);
      expect(m.heSo(1)).toBeCloseTo(daoHamSo(f, m.x0), 5);
      expect(m.heSo(2)).toBeCloseTo(daoHamSo(f, m.x0, 2) / 2, 3);
      const x = m.x0 + 0.01;
      expect(Math.abs(giaTriTaylor(m, 4, x) - f(x))).toBeLessThan(1e-9 * Math.max(1, Math.abs(f(x))));
    });
  }
  it('các mẫu theo đề thi: x·e^{2x} (GK23), e^{2x} tại 1 (GK24), √(1 − x) (GK26)', () => {
    const xe = TAYLOR_MAU.find((m) => m.id === 'gk23')!;
    expect([0, 1, 2, 3].map((k) => xe.heSo(k))).toEqual([0, 1, 2, 2]);
    const e2 = TAYLOR_MAU.find((m) => m.id === 'gk24')!;
    expect(e2.x0).toBe(1);
    expect(e2.heSo(4)).toBeCloseTo((Math.exp(2) * 16) / 24, 12);
    const can = TAYLOR_MAU.find((m) => m.id === 'gk26')!;
    expect([0, 1, 2].map((k) => can.heSo(k))).toEqual([1, -0.5, -0.125]);
  });
});
