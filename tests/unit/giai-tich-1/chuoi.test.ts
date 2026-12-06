/** Test logic minh hoạ chương 6 (chuỗi) của Giải tích 1 – viết trước mã. */
import { describe, expect, it } from 'vitest';
import {
  tongRieng,
  CHUOI_MAU,
  canTichPhan,
  TI_SO_MAU,
  tiSo,
  canBacN,
  DAN_DAU_MAU,
  doiThuTu,
  LUY_THUA_MAU,
  tongRiengLuyThua,
  banKinhUocLuong,
} from '../../../src/components/tuong-tac/giai-tich-1/lib/chuoi';

describe('tongRieng', () => {
  it('S_n của Σ 1/2ⁿ (n ≥ 1): 1/2, 3/4, 7/8', () => {
    const s = tongRieng((n) => 0.5 ** n, 1, 3);
    expect(s).toEqual([0.5, 0.75, 0.875]);
  });
});

describe('CHUOI_MAU', () => {
  it('mẫu hội tụ: S_N gần tổng đúng (sai số nhỏ hơn cận phần dư ghi trong mẫu)', () => {
    for (const m of CHUOI_MAU.filter((x) => x.tong !== undefined)) {
      const N = 4000;
      const s = tongRieng(m.a, m.n0, N - m.n0 + 1);
      expect(Math.abs(s.at(-1)! - m.tong!), m.id).toBeLessThan(m.phanDu ? m.phanDu(N) : 1e-9);
    }
  });
  it('mẫu phân kỳ được đánh dấu, và điều hoà vượt 8 sau 2000 số hạng', () => {
    const dh = CHUOI_MAU.find((m) => m.id === 'dieu-hoa')!;
    expect(dh.tong).toBeUndefined();
    expect(tongRieng(dh.a, 1, 2000).at(-1)!).toBeGreaterThan(8);
  });
  it('chuỗi lồng nhau 1/(n(n + 1)): S_n = 1 − 1/(n + 1)', () => {
    const m = CHUOI_MAU.find((x) => x.id === 'long-nhau')!;
    const s = tongRieng(m.a, 1, 9);
    expect(s[8]).toBeCloseTo(1 - 1 / 10, 12);
  });
});

describe('canTichPhan', () => {
  it('p = 2, N = 10: ∫₁^{11} ≤ S₁₀ ≤ 1 + ∫₁^{10}', () => {
    const r = canTichPhan(2, 10);
    expect(r.tong).toBeCloseTo(1.5497677311665408, 12);
    expect(r.duoi).toBeCloseTo(1 - 1 / 11, 12);
    expect(r.tren).toBeCloseTo(1.9, 12);
  });
  it('p = 1, N = 10: ln 11 ≤ S₁₀ ≤ 1 + ln 10', () => {
    const r = canTichPhan(1, 10);
    expect(r.duoi).toBeCloseTo(Math.log(11), 12);
    expect(r.tren).toBeCloseTo(1 + Math.log(10), 12);
    expect(r.duoi).toBeLessThan(r.tong);
    expect(r.tong).toBeLessThan(r.tren);
  });
});

describe('tỉ số và căn bậc n', () => {
  it('tỉ số và căn của mỗi mẫu tiến về giới hạn ghi trong mẫu', () => {
    for (const m of TI_SO_MAU) {
      expect(tiSo(m, 400), m.id).toBeCloseTo(m.L, 2);
      expect(canBacN(m, 400), m.id).toBeCloseTo(m.L, 1);
    }
  });
  it('n²/20ⁿ: tỉ số tại n = 1 là 4/20 = 0,2', () => {
    const m = TI_SO_MAU.find((x) => x.id === 'n2-20n')!;
    expect(tiSo(m, 1)).toBeCloseTo(0.2, 12);
  });
  it('n!/nⁿ không tràn số khi n lớn (dùng logarit)', () => {
    const m = TI_SO_MAU.find((x) => x.id === 'giai-thua-nn')!;
    expect(Number.isFinite(tiSo(m, 1000))).toBe(true);
    expect(tiSo(m, 1000)).toBeCloseTo(1 / Math.E, 3);
  });
});

describe('chuỗi đan dấu', () => {
  it('tổng riêng dao động quanh tổng, sai số ≤ số hạng kế tiếp', () => {
    for (const m of DAN_DAU_MAU) {
      const s = tongRieng((n) => (-1) ** (n - 1) * m.b(n), 1, 60);
      for (let k = 1; k <= 59; k++) {
        const Sk = s[k - 1]!;
        expect(Math.abs(Sk - m.tong), `${m.id}, n = ${k}`).toBeLessThanOrEqual(m.b(k + 1) + 1e-15);
        // hai tổng riêng liên tiếp nằm hai phía của tổng (khi sai số còn lớn hơn sai số làm tròn)
        if (m.b(k + 1) > 1e-12) expect((Sk - m.tong) * (s[k]! - m.tong)).toBeLessThanOrEqual(0);
      }
    }
  });
  it('doiThuTu: đổi thứ tự chuỗi 1 − 1/2 + 1/3 − … để tổng riêng tiến về T', () => {
    const r = doiThuTu(1.5, 4000);
    expect(Math.abs(r.tongRieng.at(-1)! - 1.5)).toBeLessThan(0.01);
    // dùng các số hạng dương theo đúng thứ tự 1, 1/3, 1/5, … và âm −1/2, −1/4, …
    const duong = r.soHang.filter((x) => x > 0);
    const am = r.soHang.filter((x) => x < 0);
    expect(duong.slice(0, 3)).toEqual([1, 1 / 3, 1 / 5]);
    expect(am[0]).toBe(-0.5);
    expect(am[1]).toBe(-0.25);
    expect(r.soHang.length).toBe(4000);
    const r2 = doiThuTu(-1, 4000);
    expect(Math.abs(r2.tongRieng.at(-1)! + 1)).toBeLessThan(0.01);
  });
});

describe('chuỗi luỹ thừa', () => {
  const tim = (id: string) => LUY_THUA_MAU.find((m) => m.id === id)!;
  it('Σ xⁿ tại x = 0,5 → 2', () => {
    expect(tongRiengLuyThua(tim('hinh-hoc'), 0.5, 80)).toBeCloseTo(2, 12);
  });
  it('Σ (x + 1)ⁿ/(3ⁿn) tại x = 0,5 → ln 2, tại x = −4 → −ln 2', () => {
    const m = tim('tc-3');
    expect(tongRiengLuyThua(m, 0.5, 200)).toBeCloseTo(Math.log(2), 10);
    expect(tongRiengLuyThua(m, -4, 200000)).toBeCloseTo(-Math.log(2), 5);
  });
  it('Σ (x − 1)ⁿ/(4ⁿn) tại x = 3 → ln 2', () => {
    expect(tongRiengLuyThua(tim('tc-4'), 3, 200)).toBeCloseTo(Math.log(2), 10);
  });
  it('eˣ tại x = 2 và ln(1 + x) tại x = 0,5', () => {
    expect(tongRiengLuyThua(tim('mu'), 2, 40)).toBeCloseTo(Math.exp(2), 10);
    expect(tongRiengLuyThua(tim('ln'), 0.5, 200)).toBeCloseTo(Math.log(1.5), 10);
  });
  it('bán kính ước lượng từ hệ số khớp bán kính ghi trong mẫu; mẫu có hàm tổng khớp tổng riêng bên trong', () => {
    for (const m of LUY_THUA_MAU) {
      if (Number.isFinite(m.R)) expect(banKinhUocLuong(m, 2000), m.id).toBeCloseTo(m.R, 1);
      else expect(banKinhUocLuong(m, 2000), m.id).toBeGreaterThan(50); // |1/n!|^{1/n} ≈ e/n
      if (m.tong) {
        const x = m.x0 + 0.5 * Math.min(m.R, 2);
        expect(tongRiengLuyThua(m, x, 400), m.id).toBeCloseTo(m.tong(x), 8);
      }
    }
  });
});
