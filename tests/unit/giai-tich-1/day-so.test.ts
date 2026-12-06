/**
 * Test cho logic minh hoạ chương 1–2 của Giải tích 1 (viết trước mã).
 */
import { describe, expect, it } from 'vitest';
import { compileFn } from '../../../src/lib/expr';
import {
  soHang,
  laChanTren,
  laChanDuoi,
  phanTuVuot,
  phanTuDuoi,
  xetDonDieu,
  lap,
  mangNhen,
  DAY_MAU,
  DAY_TRUY_HOI_MAU,
} from '../../../src/components/tuong-tac/giai-tich-1/lib/day-so';
import { HAM_NGUOC_MAU } from '../../../src/components/tuong-tac/giai-tich-1/lib/ham-nguoc';

describe('id mẫu không mã hoá thông tin đề thi', () => {
  it('không có id dạng gk26 (loại kỳ thi + năm)', () => {
    for (const m of [...DAY_MAU, ...DAY_TRUY_HOI_MAU]) expect(m.id).not.toMatch(/^(gk|ck)\d/);
  });
});

describe('chặn trên, chặn dưới, phần tử vượt', () => {
  const v = [0.5, 0.8, 0.9, 0.95];
  it('kiểm tra chặn trên / chặn dưới', () => {
    expect(laChanTren(v, 1)).toBe(true);
    expect(laChanTren(v, 0.95)).toBe(true);
    expect(laChanTren(v, 0.94)).toBe(false);
    expect(laChanDuoi(v, 0.5)).toBe(true);
    expect(laChanDuoi(v, 0.6)).toBe(false);
  });
  it('tìm chỉ số n (đếm từ 1) đầu tiên có aₙ > M, hoặc aₙ < m', () => {
    expect(phanTuVuot(v, 0.85)).toBe(3);
    expect(phanTuVuot(v, 0.95)).toBeNull();
    expect(phanTuDuoi(v, 0.6)).toBe(1);
    expect(phanTuDuoi(v, 0.5)).toBeNull();
  });
});

describe('đơn điệu', () => {
  it('phân loại', () => {
    expect(xetDonDieu([1, 2, 3]).kieu).toBe('tang-ngat');
    expect(xetDonDieu([1, 1, 3]).kieu).toBe('tang');
    expect(xetDonDieu([3, 2, 1]).kieu).toBe('giam-ngat');
    expect(xetDonDieu([3, 3, 1]).kieu).toBe('giam');
    const k = xetDonDieu([1, 3, 2, 4]);
    expect(k.kieu).toBe('khong-don-dieu');
    expect(k.viPham).toBe(2); // a₃ − a₂ < 0 trái chiều với a₂ − a₁ > 0
  });
});

describe('các dãy mẫu: sup, inf, max, min và tính đơn điệu ghi đúng', () => {
  for (const d of DAY_MAU) {
    it(d.id, () => {
      const a = compileFn(d.expr, 'n');
      const v = soHang(a, d.nKiem ?? 4000);
      const big = Math.max(...v);
      const small = Math.min(...v);
      if (d.max !== null) {
        expect(big).toBeCloseTo(d.max, 10);
        expect(d.sup).toBeCloseTo(d.max, 12);
      } else {
        expect(v.every((x) => x < d.sup)).toBe(true);
        expect(d.sup - big).toBeLessThan(2e-3);
      }
      if (d.min !== null) {
        expect(small).toBeCloseTo(d.min, 10);
        expect(d.inf).toBeCloseTo(d.min, 12);
      } else {
        expect(v.every((x) => x > d.inf)).toBe(true);
        expect(small - d.inf).toBeLessThan(2e-3);
      }
      expect(xetDonDieu(v.slice(0, 60)).kieu).toBe(d.donDieu);
    });
  }
});

describe('lặp và mạng nhện', () => {
  it('lap trả về x₀, x₁, …, xₙ', () => {
    expect(lap((x) => x / 2, 8, 3)).toEqual([8, 4, 2, 1]);
  });
  it('mangNhen: (x₀,0) → (x₀,x₁) → (x₁,x₁) → (x₁,x₂) …', () => {
    expect(mangNhen((x) => x / 2, 8, 2)).toEqual([
      [8, 0],
      [8, 4],
      [4, 4],
      [4, 2],
      [2, 2],
    ]);
  });
  for (const d of DAY_TRUY_HOI_MAU) {
    it(`dãy truy hồi mẫu ${d.id} hội tụ về ${d.gioiHan}`, () => {
      const g = compileFn(d.g);
      const xs = lap(g, d.x0, 200);
      expect(xs[200]).toBeCloseTo(d.gioiHan, 6);
      expect(g(d.gioiHan)).toBeCloseTo(d.gioiHan, 10);
      expect(xetDonDieu(xs.slice(0, 15)).kieu).toBe(d.donDieu);
    });
  }
});

describe('hàm ngược mẫu', () => {
  for (const h of HAM_NGUOC_MAU) {
    it(`${h.id}: f đơn điệu ngặt trên miền thu hẹp và g(f(x)) = x`, () => {
      const f = compileFn(h.f);
      const g = compileFn(h.g);
      const [a, b] = h.mien;
      const xs = Array.from({ length: 201 }, (_, i) => a + ((b - a) * i) / 200).slice(1, -1);
      const ys = xs.map(f);
      const k = xetDonDieu(ys).kieu;
      expect(['tang-ngat', 'giam-ngat']).toContain(k);
      for (const x of xs) expect(g(f(x))).toBeCloseTo(x, 8);
    });
  }
});
