import { describe, expect, it } from 'vitest';
import {
  saiSoTuyetDoi,
  saiSoTuongDoi,
  lamTron,
  lamTronCoNghia,
  chuSoCoNghia,
  chuSoChac,
  uocLuongLanTruyen,
  khoangThat,
  tinhVoiTChuSo,
  epsilonMay,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/sai-so';

describe('sai số tuyệt đối, tương đối', () => {
  it('đúng định nghĩa', () => {
    expect(saiSoTuyetDoi(Math.PI, 3.14)).toBeCloseTo(0.0015927, 6);
    expect(saiSoTuongDoi(Math.PI, 3.14)).toBeCloseTo(0.0015927 / 3.14, 6);
  });
  it('sai số tương đối với số gần đúng bằng 0 là vô cực', () => {
    expect(saiSoTuongDoi(1e-3, 0)).toBe(Infinity);
  });
});

describe('làm tròn', () => {
  it('làm tròn tới k chữ số thập phân, nửa lên (xa số 0)', () => {
    expect(lamTron(2.345, 2)).toBe(2.35); // 2.345 lưu trong máy là 2.34499999… vẫn phải ra 2.35
    expect(lamTron(-2.345, 2)).toBe(-2.35);
    expect(lamTron(1.005, 2)).toBe(1.01);
    expect(lamTron(3.14159, 3)).toBe(3.142);
    expect(lamTron(0.5, 0)).toBe(1);
  });
  it('làm tròn tới t chữ số có nghĩa', () => {
    expect(lamTronCoNghia(0.00123456, 3)).toBe(0.00123);
    expect(lamTronCoNghia(98765, 2)).toBe(99000);
    expect(lamTronCoNghia(-1.2345, 4)).toBe(-1.235);
  });
});

describe('chữ số có nghĩa', () => {
  it('đếm từ chữ số khác 0 đầu tiên, kể cả số 0 ở cuối phần thập phân', () => {
    expect(chuSoCoNghia('0.0030140')).toBe(5);
    expect(chuSoCoNghia('3.14')).toBe(3);
    expect(chuSoCoNghia('-12.0')).toBe(3);
    expect(chuSoCoNghia('0')).toBe(0);
  });
});

describe('chữ số chắc', () => {
  it('a = 3,1416, Δ = 0,0005 thì 3,141 chắc, chữ số 6 không chắc (ω = 1/2)', () => {
    const r = chuSoChac('3.1416', 0.0005);
    expect(r.chuSo.map((c) => c.d).join('')).toBe('31416');
    expect(r.chuSo.map((c) => c.chac)).toEqual([true, true, true, true, false]);
    expect(r.soChuSoChac).toBe(4);
  });
  it('biên đúng bằng ω·10^k vẫn tính là chắc', () => {
    const r = chuSoChac('2.71', 0.005);
    expect(r.chuSo.map((c) => c.chac)).toEqual([true, true, true]);
  });
  it('ω = 1 nới lỏng điều kiện', () => {
    expect(chuSoChac('2.71', 0.009).soChuSoChac).toBe(2);
    expect(chuSoChac('2.71', 0.009, 1).soChuSoChac).toBe(3);
  });
  it('số 0 đứng đầu không phải chữ số có nghĩa nên không xét', () => {
    const r = chuSoChac('0.0523', 0.0004);
    expect(r.chuSo.map((c) => c.d).join('')).toBe('523');
    expect(r.chuSo.map((c) => c.hang)).toEqual([-2, -3, -4]);
    expect(r.soChuSoChac).toBe(2);
  });
  it('số nguyên lớn', () => {
    const r = chuSoChac('12345', 50);
    expect(r.chuSo.map((c) => c.chac)).toEqual([true, true, true, false, false]);
  });
});

describe('lan truyền sai số (ước lượng tuyến tính)', () => {
  it('tổng: Δ = Δx + Δy', () => {
    expect(uocLuongLanTruyen(([x, y]) => x! + y!, [2, 3], [0.01, 0.02])).toBeCloseTo(0.03, 8);
  });
  it('tích: Δ ≈ |y|Δx + |x|Δy', () => {
    expect(uocLuongLanTruyen(([x, y]) => x! * y!, [2, 3], [0.01, 0.02])).toBeCloseTo(3 * 0.01 + 2 * 0.02, 7);
  });
  it('thương: δ ≈ δx + δy', () => {
    const d = uocLuongLanTruyen(([x, y]) => x! / y!, [2, 4], [0.02, 0.04]);
    expect(d / 0.5).toBeCloseTo(0.01 + 0.01, 6);
  });
  it('khoảng thật của f trên hộp sai số chứa giá trị và gần ước lượng tuyến tính khi sai số nhỏ', () => {
    const [lo, hi] = khoangThat(([x, y]) => x! * y!, [2, 3], [0.01, 0.02]);
    expect(lo).toBeCloseTo(1.99 * 2.98, 8);
    expect(hi).toBeCloseTo(2.01 * 3.02, 8);
  });
});

describe('số học t chữ số và epsilon máy', () => {
  it('mỗi phép toán làm tròn về t chữ số có nghĩa', () => {
    // 1/3 với 4 chữ số = 0,3333; nhân 3 = 0,9999
    const r = tinhVoiTChuSo(4, (op) => op.nhan(op.chia(1, 3), 3));
    expect(r).toBe(0.9999);
  });
  it('mất chữ số khi trừ hai số gần nhau', () => {
    // √1001 − √1000 với 4 chữ số: 31,64 − 31,62 = 0,02 (giá trị đúng 0,0158074…)
    const r = tinhVoiTChuSo(4, (op) => op.tru(op.can(1001), op.can(1000)));
    expect(r).toBeCloseTo(0.02, 12);
    const tot = tinhVoiTChuSo(4, (op) => op.chia(1, op.cong(op.can(1001), op.can(1000))));
    expect(tot).toBeCloseTo(0.01581, 12);
  });
  it('epsilon máy của double là 2^-52', () => {
    expect(epsilonMay()).toBe(2 ** -52);
  });
});
