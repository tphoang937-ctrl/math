import { describe, expect, it } from 'vitest';
import {
  chieu3D,
  chieuLenKhongGianCon,
  chuan,
  gramSchmidt,
  tichCoHuong,
  tichVoHuong,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/vecto-so';

const gan = (a: number[], b: number[]) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, 9));

describe('phép toán vectơ số thực', () => {
  it('tích vô hướng, chuẩn, tích có hướng', () => {
    expect(tichVoHuong([1, 2, 3], [4, -5, 6])).toBe(12);
    expect(chuan([3, 4])).toBe(5);
    expect(tichCoHuong([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
    expect(tichCoHuong([1, 2, 3], [4, 5, 6])).toEqual([-3, 6, -3]);
  });
});

describe('Gram–Schmidt', () => {
  it('trực chuẩn hoá hệ độc lập', () => {
    const q = gramSchmidt([
      [1, 1, 0],
      [1, 0, 1],
    ]);
    expect(q).toHaveLength(2);
    gan(q[0]!, [1 / Math.SQRT2, 1 / Math.SQRT2, 0]);
    gan(q[1]!, [1 / Math.sqrt(6), -1 / Math.sqrt(6), 2 / Math.sqrt(6)]);
    expect(tichVoHuong(q[0]!, q[1]!)).toBeCloseTo(0, 12);
  });
  it('bỏ vectơ phụ thuộc vào các vectơ trước', () => {
    const q = gramSchmidt([
      [1, 2, 3],
      [2, 4, 6],
      [0, 0, 1],
    ]);
    expect(q).toHaveLength(2);
  });
  it('hệ chỉ có vectơ 0 cho kết quả rỗng', () => {
    expect(gramSchmidt([[0, 0, 0]])).toEqual([]);
  });
});

describe('hình chiếu trực giao', () => {
  it('chiếu lên mặt phẳng z = 0', () => {
    gan(chieuLenKhongGianCon([3, -2, 5], [[1, 0, 0], [1, 1, 0]]), [3, -2, 0]);
  });
  it('chiếu lên đường thẳng span{(1, 1)}', () => {
    gan(chieuLenKhongGianCon([2, 0], [[1, 1]]), [1, 1]);
  });
});

describe('phép chiếu 3D lên màn hình', () => {
  it('nhìn ngang (nghiêng 0, quay 0): trục x sang phải, trục z lên trên, trục y đi vào trong', () => {
    const P = chieu3D(0, 0);
    gan(P([1, 0, 0]).slice(0, 2), [1, 0]);
    gan(P([0, 0, 1]).slice(0, 2), [0, 1]);
    gan(P([0, 1, 0]).slice(0, 2), [0, 0]);
    expect(P([0, 1, 0])[2]).toBeGreaterThan(P([0, 0, 0])[2]);
  });
  it('nhìn từ trên xuống (nghiêng π/2): trục y hướng lên màn hình', () => {
    const P = chieu3D(0, Math.PI / 2);
    gan(P([0, 1, 0]).slice(0, 2), [0, 1]);
    gan(P([0, 0, 1]).slice(0, 2), [0, 0]);
  });
  it('phép chiếu bảo toàn độ dài của vectơ song song mặt màn hình', () => {
    const P = chieu3D(0.7, 0.4);
    const [u, v] = P([Math.cos(0.7), -Math.sin(0.7), 0]);
    expect(Math.hypot(u, v)).toBeCloseTo(1, 9);
  });
});
