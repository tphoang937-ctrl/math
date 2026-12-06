import { describe, it, expect } from 'vitest';
import {
  huuTi,
  docHuuTi,
  vietHuuTi,
  vietThapPhan,
  dauBinhPhuongTru2,
  buocGanCan2,
  xapXiCan2,
  phanSoTrongKhoang,
} from '../../../src/components/tuong-tac/co-so-toan/lib/so-thuc';

describe('số hữu tỉ chính xác', () => {
  it('rút gọn và chuẩn hoá dấu', () => {
    expect(huuTi(6n, 4n)).toEqual({ p: 3n, q: 2n });
    expect(huuTi(3n, -6n)).toEqual({ p: -1n, q: 2n });
    expect(huuTi(0n, 5n)).toEqual({ p: 0n, q: 1n });
    expect(() => huuTi(1n, 0n)).toThrow();
  });
  it('đọc phân số, số thập phân dấu phẩy hoặc chấm, số nguyên', () => {
    expect(docHuuTi('3/2')).toEqual({ p: 3n, q: 2n });
    expect(docHuuTi(' 1,5 ')).toEqual({ p: 3n, q: 2n });
    expect(docHuuTi('1.414')).toEqual({ p: 707n, q: 500n });
    expect(docHuuTi('-2')).toEqual({ p: -2n, q: 1n });
    expect(docHuuTi('abc')).toBeNull();
    expect(docHuuTi('1/0')).toBeNull();
    expect(docHuuTi('')).toBeNull();
  });
  it('viết phân số và thập phân (dấu phẩy, cắt bớt về phía 0)', () => {
    expect(vietHuuTi({ p: 3n, q: 2n })).toBe('3/2');
    expect(vietHuuTi({ p: 4n, q: 1n })).toBe('4');
    expect(vietThapPhan({ p: 1n, q: 3n }, 4)).toBe('0,3333');
    expect(vietThapPhan({ p: 17n, q: 12n }, 6)).toBe('1,416666');
    expect(vietThapPhan({ p: 2n, q: 1n }, 3)).toBe('2,000');
    expect(vietThapPhan({ p: 2n, q: 1n }, 0)).toBe('2');
  });
});

describe('lỗ hổng của Q tại √2', () => {
  it('dấu của r² − 2', () => {
    expect(dauBinhPhuongTru2({ p: 3n, q: 2n })).toBe(1);
    expect(dauBinhPhuongTru2({ p: 7n, q: 5n })).toBe(-1);
    expect(dauBinhPhuongTru2({ p: 0n, q: 1n })).toBe(-1);
  });
  it('bước (2r + 2)/(r + 2): từ chặn trên ra chặn trên nhỏ hơn, từ phần tử ra phần tử lớn hơn', () => {
    // r = 3/2 (r² > 2) → 10/7, 10/7 < 3/2 và (10/7)² = 100/49 > 2
    const s = buocGanCan2({ p: 3n, q: 2n });
    expect(s).toEqual({ p: 10n, q: 7n });
    expect(dauBinhPhuongTru2(s)).toBe(1);
    // r = 1 (r² < 2) → 4/3, 4/3 > 1 và 16/9 < 2
    const t = buocGanCan2({ p: 1n, q: 1n });
    expect(t).toEqual({ p: 4n, q: 3n });
    expect(dauBinhPhuongTru2(t)).toBe(-1);
  });
  it('lặp nhiều bước vẫn không bao giờ chạm √2', () => {
    let r = { p: 2n, q: 1n };
    for (let i = 0; i < 30; i++) {
      const s = buocGanCan2(r);
      expect(dauBinhPhuongTru2(s)).toBe(1);
      expect(s.p * r.q < r.p * s.q).toBe(true); // s < r
      r = s;
    }
  });
  it('xấp xỉ thập phân dưới và trên của √2', () => {
    expect(xapXiCan2(0)).toMatchObject({ duoi: '1', tren: '2' });
    expect(xapXiCan2(1)).toMatchObject({ duoi: '1,4', tren: '1,5' });
    expect(xapXiCan2(3)).toMatchObject({ duoi: '1,414', tren: '1,415' });
    expect(xapXiCan2(10)).toMatchObject({ duoi: '1,4142135623', tren: '1,4142135624' });
    const x = xapXiCan2(5);
    expect(dauBinhPhuongTru2(x.a)).toBe(-1);
    expect(dauBinhPhuongTru2(x.b)).toBe(1);
    expect(x.tren).toBe('1,41422');
  });
});

describe('Q trù mật: phân số m/n trong (a, b)', () => {
  it('n là số nhỏ nhất với n(b − a) > 1, m = ⌊na⌋ + 1', () => {
    expect(phanSoTrongKhoang(0.3, 0.35)).toEqual({ n: 21, m: 7 });
    expect(phanSoTrongKhoang(1, 2.5)).toEqual({ n: 1, m: 2 });
    expect(phanSoTrongKhoang(-0.52, -0.5)).toEqual({ n: 51, m: -26 });
  });
  it('kết quả luôn nằm trong khoảng', () => {
    const cases: [number, number][] = [
      [Math.SQRT2, 1.4143],
      [0, 0.001],
      [-3.7, -3.69],
      [0.999, 1],
      [2, 2.0004],
    ];
    for (const [a, b] of cases) {
      const { m, n } = phanSoTrongKhoang(a, b);
      expect(m / n).toBeGreaterThan(a);
      expect(m / n).toBeLessThan(b);
    }
  });
  it('báo lỗi khi a ≥ b', () => expect(() => phanSoTrongKhoang(1, 1)).toThrow());
});
