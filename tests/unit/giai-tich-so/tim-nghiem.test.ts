/** Test cho các thuật toán tìm nghiệm của chương 2 (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  chiaDoi,
  soBuocChiaDoi,
  lapDon,
  soBuocLapDon,
  saiSoTienNghiem,
  saiSoHauNghiem,
  newton,
  dayCung,
  catTuyen,
  uocLuongBac,
  bacHoiQuy,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/tim-nghiem';

const SQRT2 = Math.SQRT2;

describe('chia đôi', () => {
  it('x² − 2 trên [1; 2]: mỗi bước khoảng co một nửa và cận sai số luôn đúng', () => {
    const r = chiaDoi((x) => x * x - 2, 1, 2, { soBuoc: 20 });
    expect(r.buoc).toHaveLength(20);
    r.buoc.forEach((b, n) => {
      expect(b.b - b.a).toBeCloseTo(1 / 2 ** n, 12);
      expect(b.c).toBeCloseTo((b.a + b.b) / 2, 14);
      expect(Math.abs(b.c - SQRT2)).toBeLessThanOrEqual(b.canSaiSo + 1e-15);
      expect(b.canSaiSo).toBeCloseTo(1 / 2 ** (n + 1), 14);
    });
    expect(r.buoc[0]).toMatchObject({ a: 1, b: 2, c: 1.5 });
    expect(r.buoc[1]).toMatchObject({ a: 1, b: 1.5, c: 1.25 });
    expect(r.buoc[2]).toMatchObject({ a: 1.25, b: 1.5, c: 1.375 });
  });
  it('dừng khi cận sai số nhỏ hơn dung sai', () => {
    const r = chiaDoi((x) => x * x - 2, 1, 2, { tol: 1e-3 });
    expect(r.buoc.at(-1)!.canSaiSo).toBeLessThanOrEqual(1e-3);
    expect(r.buoc.at(-2)!.canSaiSo).toBeGreaterThan(1e-3);
    expect(r.buoc).toHaveLength(soBuocChiaDoi(1, 2, 1e-3) + 1);
  });
  it('báo lỗi khi f(a), f(b) cùng dấu', () => {
    expect(() => chiaDoi((x) => x * x + 1, -1, 1, { soBuoc: 5 })).toThrow(/trái dấu/);
  });
  it('dừng ngay khi gặp đúng nghiệm', () => {
    const r = chiaDoi((x) => x - 1.5, 1, 2, { soBuoc: 10 });
    expect(r.buoc).toHaveLength(1);
    expect(r.nghiem).toBe(1.5);
  });
  it('số bước cần thiết: (b − a)/2^(n+1) ≤ ε', () => {
    expect(soBuocChiaDoi(1, 2, 1e-6)).toBe(19);
    expect(soBuocChiaDoi(0, 1, 0.5)).toBe(0);
    expect(soBuocChiaDoi(0, 1, 0.01)).toBe(6);
  });
});

describe('lặp đơn', () => {
  it('x = cos x hội tụ về 0,7390851332', () => {
    const r = lapDon(Math.cos, 1, { soBuoc: 100 }); // tỷ số hội tụ ≈ 0,67 nên cần khoảng 70 bước cho 12 chữ số
    expect(r.x.at(-1)).toBeCloseTo(0.7390851332151607, 12);
    expect(r.x[0]).toBe(1);
    expect(r.x[1]).toBeCloseTo(Math.cos(1), 15);
  });
  it('đánh giá tiên nghiệm và hậu nghiệm đều chặn được sai số thật', () => {
    // φ(x) = e^{−x} trên [0,5; 1], q = e^{−0,5}
    const q = Math.exp(-0.5);
    const xs = lapDon((x) => Math.exp(-x), 0.5, { soBuoc: 15 }).x;
    const nghiem = 0.5671432904097838;
    for (let n = 1; n < xs.length; n++) {
      expect(Math.abs(xs[n]! - nghiem)).toBeLessThanOrEqual(saiSoTienNghiem(q, xs[0]!, xs[1]!, n));
      expect(Math.abs(xs[n]! - nghiem)).toBeLessThanOrEqual(saiSoHauNghiem(q, xs[n]!, xs[n - 1]!));
    }
  });
  it('số bước theo đánh giá tiên nghiệm (bài ln x + x = 0, ε = 10⁻³): 12 bước, x₁₂ ≈ 0,5670673519', () => {
    const q = Math.exp(-0.5);
    const xs = lapDon((x) => Math.exp(-x), 0.5, { soBuoc: 12 }).x;
    expect(soBuocLapDon(q, Math.abs(xs[1]! - xs[0]!), 1e-3)).toBe(12);
    expect(xs[12]).toBeCloseTo(0.5670673519, 9);
  });
  it('dừng theo dung sai hậu nghiệm khi cho q', () => {
    const q = Math.exp(-0.5);
    const r = lapDon((x) => Math.exp(-x), 0.5, { tol: 1e-6, q });
    const n = r.x.length - 1;
    expect(saiSoHauNghiem(q, r.x[n]!, r.x[n - 1]!)).toBeLessThanOrEqual(1e-6);
    expect(saiSoHauNghiem(q, r.x[n - 1]!, r.x[n - 2]!)).toBeGreaterThan(1e-6);
  });
  it('hàm lặp có |φ′| > 1 tại điểm bất động thì phân kỳ', () => {
    // φ(x) = x²: điểm bất động 1, φ′(1) = 2 > 1
    const r = lapDon((x) => x * x, 1.01, { soBuoc: 10 });
    expect(r.x.at(-1)!).toBeGreaterThan(10);
    expect(r.phanKy).toBe(true);
  });
  it('hội tụ tuyến tính với tỷ số |φ′(x*)|', () => {
    const xs = lapDon(Math.cos, 1, { soBuoc: 40 }).x;
    const nghiem = 0.7390851332151607;
    const e = xs.map((x) => Math.abs(x - nghiem));
    expect(e[31]! / e[30]!).toBeCloseTo(Math.sin(nghiem), 3);
  });
});

describe('Newton', () => {
  it('x² − 2 từ x₀ = 1: x₁ = 1,5; x₂ = 17/12; hội tụ bậc hai với hằng số f″/(2f′) = 1/(2√2)', () => {
    const r = newton((x) => x * x - 2, (x) => 2 * x, 1, { soBuoc: 5 });
    expect(r.buoc[1]!.x).toBe(1.5);
    expect(r.buoc[2]!.x).toBeCloseTo(17 / 12, 15);
    const e = r.buoc.map((b) => Math.abs(b.x - SQRT2));
    expect(e[4]! / e[3]! ** 2).toBeCloseTo(1 / (2 * SQRT2), 3);
    expect(r.buoc.at(-1)!.x).toBeCloseTo(SQRT2, 15);
  });
  it('bậc hội tụ ước lượng từ dữ liệu ≈ 2', () => {
    const r = newton((x) => Math.exp(x) - 3, Math.exp, 2, { soBuoc: 6 });
    const e = r.buoc.map((b) => Math.abs(b.x - Math.log(3))).filter((v) => v > 1e-14);
    const p = uocLuongBac(e);
    expect(p.at(-1)!).toBeGreaterThan(1.8);
    expect(p.at(-1)!).toBeLessThan(2.2);
  });
  it('x³ − 2x + 2 từ x₀ = 0 rơi vào chu trình 0 → 1 → 0', () => {
    const r = newton((x) => x ** 3 - 2 * x + 2, (x) => 3 * x * x - 2, 0, { soBuoc: 6 });
    expect(r.buoc.map((b) => b.x)).toEqual([0, 1, 0, 1, 0, 1, 0]);
    expect(r.ketLuan).toBe('chu-trinh');
  });
  it('arctan x: x₀ = 1 hội tụ về 0, x₀ = 1,5 phân kỳ', () => {
    const f = Math.atan;
    const df = (x: number) => 1 / (1 + x * x);
    expect(newton(f, df, 1, { soBuoc: 8 }).ketLuan).toBe('hoi-tu');
    expect(newton(f, df, 1.5, { soBuoc: 8 }).ketLuan).toBe('phan-ky');
  });
  it('đạo hàm bằng 0 thì dừng và báo', () => {
    const r = newton((x) => x * x - 1, (x) => 2 * x, 0, { soBuoc: 5 });
    expect(r.ketLuan).toBe('dao-ham-bang-0');
    expect(r.buoc).toHaveLength(1);
  });
  it('nghiệm bội 2: hội tụ tuyến tính với tỷ số 1/2', () => {
    const r = newton((x) => (x - 1) ** 2, (x) => 2 * (x - 1), 2, { soBuoc: 10 });
    const e = r.buoc.map((b) => Math.abs(b.x - 1));
    expect(e[6]! / e[5]!).toBeCloseTo(0.5, 10);
  });
  it('dừng theo |xₙ − xₙ₋₁| < tol', () => {
    const r = newton((x) => x * x - 2, (x) => 2 * x, 1, { tol: 1e-10 });
    const n = r.buoc.length - 1;
    expect(Math.abs(r.buoc[n]!.x - r.buoc[n - 1]!.x)).toBeLessThan(1e-10);
    expect(r.ketLuan).toBe('hoi-tu');
  });
});

describe('dây cung và cát tuyến', () => {
  it('dây cung cho x² − 2 trên [1; 2]: đầu mút 2 cố định, hội tụ tuyến tính, x₁ = 4/3', () => {
    const r = dayCung((x) => x * x - 2, 1, 2, { soBuoc: 30 });
    expect(r.diemCoDinh).toBe(2);
    expect(r.x[1]).toBeCloseTo(4 / 3, 15);
    expect(r.x.at(-1)).toBeCloseTo(SQRT2, 12);
    const e = r.x.map((x) => Math.abs(x - SQRT2));
    // tỷ số tiệm cận g′(x*) = 1 − f′(x*)(d − x*)/f(d) với d = 2: 1 − 2√2(2 − √2)/2 = 3 − 2√2
    expect(e[11]! / e[10]!).toBeCloseTo(3 - 2 * SQRT2, 4);
  });
  it('cát tuyến có bậc hội tụ ≈ 1,618', () => {
    const r = catTuyen((x) => x ** 3 - 2, 1, 2, { soBuoc: 9 });
    const goc = Math.cbrt(2);
    const e = r.x.map((x) => Math.abs(x - goc)).filter((v) => v > 1e-15);
    const p = uocLuongBac(e);
    expect(p.at(-1)!).toBeGreaterThan(1.45);
    expect(p.at(-1)!).toBeLessThan(1.8);
  });
  it('ước lượng bậc của chia đôi trung bình ≈ 1 (tỷ số 1/2)', () => {
    const e = Array.from({ length: 12 }, (_, n) => 2 ** -n);
    expect(uocLuongBac(e).every((p) => Math.abs(p - 1) < 1e-12)).toBe(true);
  });
});

describe('bậc hội tụ theo hồi quy log|eₙ₊₁| theo log|eₙ|', () => {
  it('dãy eₙ₊₁ = C·eₙ^p cho đúng p', () => {
    const e = [0.1];
    for (let i = 0; i < 4; i++) e.push(0.5 * e.at(-1)! ** 2);
    expect(bacHoiQuy(e)).toBeCloseTo(2, 10);
    const g = Array.from({ length: 20 }, (_, n) => 0.3 * 0.7 ** n);
    expect(bacHoiQuy(g)).toBeCloseTo(1, 10);
  });
  it('chia đôi trên x³ − 2x − 5: sai số dao động nhưng độ dốc chung ≈ 1', () => {
    const goc = 2.0945514815423265;
    const e = chiaDoi((x) => x ** 3 - 2 * x - 5, 2, 3, { soBuoc: 40 }).buoc.map((b) => Math.abs(b.c - goc));
    expect(bacHoiQuy(e)).toBeGreaterThan(0.8);
    expect(bacHoiQuy(e)).toBeLessThan(1.2);
  });
  it('bỏ qua sai số đã chạm sai số máy (≤ 1e-13) và cần ít nhất 2 cặp', () => {
    expect(bacHoiQuy([0.1, 1e-3, 1e-15, 0])).toBeNaN();
  });
});
