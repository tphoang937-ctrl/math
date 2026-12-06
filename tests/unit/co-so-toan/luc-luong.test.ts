import { describe, it, expect } from 'vitest';
import {
  chuSoMoi,
  duongCheo,
  dungSoCantor,
  viTriKhac,
  khaiTrien,
  danhSachNgauNhien,
  ucln,
  thuTuZigzag,
  dayHuuTiDuong,
  capCantor,
  boCapCantor,
} from '../../../src/components/tuong-tac/co-so-toan/lib/luc-luong';

describe('đường chéo Cantor', () => {
  it('quy tắc đổi chữ số: 5 → 4, mọi chữ số khác → 5 (chỉ dùng 4 và 5, tránh 0 và 9)', () => {
    expect(chuSoMoi(5)).toBe(4);
    for (const d of [0, 1, 2, 3, 4, 6, 7, 8, 9]) expect(chuSoMoi(d)).toBe(5);
    for (let d = 0; d <= 9; d++) expect(chuSoMoi(d)).not.toBe(d);
  });
  it('đọc chữ số thứ n của số thứ n', () => {
    expect(duongCheo(['5123', '3456', '7777', '1235'])).toEqual([5, 4, 7, 5]);
    expect(duongCheo(['12', '34'])).toEqual([1, 4]);
  });
  it('dựng số y: đủ n bước, hoặc dừng sớm sau k bước', () => {
    const ds = ['5123', '3456', '7777', '1235'];
    expect(dungSoCantor(ds)).toBe('4554');
    expect(dungSoCantor(ds, 2)).toBe('45');
    expect(dungSoCantor(ds, 0)).toBe('');
  });
  it('y khác số thứ n ở đúng chữ số thứ n (và có thể khác sớm hơn)', () => {
    const ds = danhSachNgauNhien(8, 8, 7);
    const y = dungSoCantor(ds);
    ds.forEach((x, n) => {
      expect(y[n]).not.toBe(x[n]);
      const k = viTriKhac(y, x);
      expect(k).toBeGreaterThanOrEqual(0);
      expect(k).toBeLessThanOrEqual(n);
    });
    expect(viTriKhac('123', '123')).toBe(-1);
    expect(viTriKhac('123', '129')).toBe(2);
  });
});

describe('khai triển thập phân', () => {
  it('p/q với 0 ≤ p < q, k chữ số sau dấu phẩy (cắt, không làm tròn)', () => {
    expect(khaiTrien(1, 2, 4)).toBe('5000');
    expect(khaiTrien(1, 3, 5)).toBe('33333');
    expect(khaiTrien(1, 7, 7)).toBe('1428571');
    expect(khaiTrien(2, 3, 3)).toBe('666');
    expect(khaiTrien(0, 5, 3)).toBe('000');
  });
  it('báo lỗi khi không nằm trong [0; 1)', () => {
    expect(() => khaiTrien(3, 2, 2)).toThrow();
    expect(() => khaiTrien(1, 0, 2)).toThrow();
  });
});

describe('danh sách ngẫu nhiên có hạt giống', () => {
  it('n xâu, mỗi xâu k chữ số; cùng hạt giống cho cùng danh sách', () => {
    const a = danhSachNgauNhien(6, 9, 42);
    expect(a).toHaveLength(6);
    for (const x of a) expect(x).toMatch(/^\d{9}$/);
    expect(danhSachNgauNhien(6, 9, 42)).toEqual(a);
    expect(danhSachNgauNhien(6, 9, 43)).not.toEqual(a);
  });
});

describe('đếm số hữu tỉ dương theo đường zigzag', () => {
  it('ước chung lớn nhất', () => {
    expect(ucln(12, 18)).toBe(6);
    expect(ucln(7, 5)).toBe(1);
    expect(ucln(4, 4)).toBe(4);
  });
  it('đi theo các đường chéo p + q = 2, 3, 4…, đổi chiều luân phiên', () => {
    const o = thuTuZigzag(10).map(({ p, q }) => `${p}/${q}`);
    expect(o).toEqual(['1/1', '1/2', '2/1', '3/1', '2/2', '1/3', '1/4', '2/3', '3/2', '4/1']);
  });
  it('mỗi ô (p, q) được đi qua đúng một lần', () => {
    const o = thuTuZigzag(55); // đủ 10 đường chéo đầu: 1 + 2 + … + 10
    const khoa = new Set(o.map(({ p, q }) => `${p},${q}`));
    expect(khoa.size).toBe(55);
    for (let p = 1; p <= 10; p++) for (let q = 1; p + q <= 11; q++) expect(khoa.has(`${p},${q}`)).toBe(true);
  });
  it('dãy số hữu tỉ dương bỏ qua phân số chưa tối giản, không lặp giá trị', () => {
    const d = dayHuuTiDuong(11).map(({ p, q }) => `${p}/${q}`);
    expect(d).toEqual(['1/1', '1/2', '2/1', '3/1', '1/3', '1/4', '2/3', '3/2', '4/1', '5/1', '1/5']);
    const gt = dayHuuTiDuong(200).map(({ p, q }) => p / q);
    expect(new Set(gt).size).toBe(200);
  });
});

describe('song ánh Cantor N × N → N', () => {
  it('π(m, n) = (m + n)(m + n + 1)/2 + n', () => {
    expect(capCantor(0, 0)).toBe(0);
    expect(capCantor(1, 0)).toBe(1);
    expect(capCantor(0, 1)).toBe(2);
    expect(capCantor(2, 3)).toBe(18);
  });
  it('là song ánh: boCapCantor là ánh xạ ngược trên 0..999', () => {
    for (let k = 0; k < 1000; k++) {
      const [m, n] = boCapCantor(k);
      expect(capCantor(m, n)).toBe(k);
    }
    for (let m = 0; m < 30; m++) for (let n = 0; n < 30; n++) expect(boCapCantor(capCantor(m, n))).toEqual([m, n]);
  });
});
