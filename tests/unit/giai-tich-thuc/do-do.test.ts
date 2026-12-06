/** Test cho logic chương Độ đo (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  sinhSigmaDaiSo,
  tapCantor,
  lietKeHuuTi,
  doDaiHop,
} from '../../../src/components/tuong-tac/giai-tich-thuc/lib/do-do';

// tập con của {0, …, n−1} viết dạng bitmask
const tap = (...ps: number[]) => ps.reduce((m, p) => m | (1 << p), 0);

describe('sinhSigmaDaiSo', () => {
  it('X = {a,b,c,d}, F = {{a,b}}: σ(F) = {∅, {a,b}, {c,d}, X}', () => {
    const r = sinhSigmaDaiSo(4, [tap(0, 1)]);
    expect(r.nguyenTu.sort((a, b) => a - b)).toEqual([tap(0, 1), tap(2, 3)]);
    expect(r.tap.sort((a, b) => a - b)).toEqual([0, tap(0, 1), tap(2, 3), tap(0, 1, 2, 3)]);
  });
  it('hai tập sinh {a}, {a,b} trên 4 điểm: nguyên tử {a}, {b}, {c,d}; σ-đại số có 2³ = 8 tập', () => {
    const r = sinhSigmaDaiSo(4, [tap(0), tap(0, 1)]);
    expect(r.nguyenTu).toHaveLength(3);
    expect(r.tap).toHaveLength(8);
  });
  it('kết quả đóng với phần bù và hợp', () => {
    const r = sinhSigmaDaiSo(5, [tap(0, 1), tap(1, 2, 3)]);
    const S = new Set(r.tap);
    const full = (1 << 5) - 1;
    for (const a of r.tap) {
      expect(S.has(full & ~a)).toBe(true);
      for (const b of r.tap) expect(S.has(a | b)).toBe(true);
    }
  });
  it('không có tập sinh: σ-đại số tầm thường {∅, X}', () => {
    expect(sinhSigmaDaiSo(3, []).tap).toHaveLength(2);
  });
});

describe('tapCantor', () => {
  it('bước k có 2^k đoạn, tổng độ dài (2/3)^k', () => {
    for (let k = 0; k <= 6; k++) {
      const I = tapCantor(k);
      expect(I).toHaveLength(2 ** k);
      const L = I.reduce((s, [a, b]) => s + (b - a), 0);
      expect(L).toBeCloseTo((2 / 3) ** k, 12);
    }
  });
  it('bước 1 là [0; 1/3] ∪ [2/3; 1]', () => {
    const [a, b] = tapCantor(1);
    expect(a![0]).toBe(0);
    expect(a![1]).toBeCloseTo(1 / 3, 12);
    expect(b![0]).toBeCloseTo(2 / 3, 12);
    expect(b![1]).toBe(1);
  });
});

describe('phủ các số hữu tỉ', () => {
  it('liệt kê không trùng các phân số tối giản trong [0; 1] theo mẫu tăng dần', () => {
    const q = lietKeHuuTi(6);
    expect(q.slice(0, 6)).toEqual([0, 1, 1 / 2, 1 / 3, 2 / 3, 1 / 4]);
    expect(new Set(lietKeHuuTi(50)).size).toBe(50);
  });
  it('độ dài của hợp ≤ tổng độ dài, và bằng tổng khi các khoảng rời nhau', () => {
    expect(doDaiHop([[0, 1], [2, 3]])).toBeCloseTo(2, 12);
    expect(doDaiHop([[0, 2], [1, 3]])).toBeCloseTo(3, 12);
    expect(doDaiHop([[0, 3], [1, 2]])).toBeCloseTo(3, 12);
    const eps = 0.1;
    const I = lietKeHuuTi(40).map((q, i): [number, number] => [q - eps / 2 ** (i + 2), q + eps / 2 ** (i + 2)]);
    expect(doDaiHop(I)).toBeLessThanOrEqual(eps);
  });
});
