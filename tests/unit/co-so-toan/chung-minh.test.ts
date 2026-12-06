import { describe, it, expect } from 'vitest';
import { GIA_THUYET, firstCounterexample, isPrime } from '../../../src/components/tuong-tac/co-so-toan/lib/chung-minh';
import { fallen, CONG_THUC_QUY_NAP } from '../../../src/components/tuong-tac/co-so-toan/lib/domino';

const g = (id: string) => GIA_THUYET.find((x) => x.id === id)!;

describe('giả thuyết và phản ví dụ', () => {
  it('kiểm tra nguyên tố, kể cả số lớn', () => {
    expect([1, 2, 3, 4, 41, 1681].map(isPrime)).toEqual([false, true, true, false, true, false]);
    expect(isPrime(4294967297)).toBe(false); // 641 · 6700417
    expect(isPrime(65537)).toBe(true);
  });
  it('n² + n + 41 nguyên tố với n = 0..39, sai ở n = 40', () => {
    expect(firstCounterexample(g('euler'), 39)).toBeNull();
    expect(firstCounterexample(g('euler'), 100)).toBe(40);
    expect(g('euler').chiTiet(40)).toContain('1681 = 41 · 41');
  });
  it('số Fermat 2^(2^n) + 1: sai ở n = 5', () => {
    expect(firstCounterexample(g('fermat'), 5)).toBe(5);
    expect(g('fermat').chiTiet(5)).toContain('641');
  });
  it('2^p − 1 với p nguyên tố: sai ở p = 11', () => {
    expect(firstCounterexample(g('mersenne'), 100)).toBe(11);
    expect(g('mersenne').chiTiet(11)).toContain('2047 = 23 · 89');
  });
  it('2^n > n² với n ≥ 1: sai ở n = 2', () => expect(firstCounterexample(g('mu-hai'), 20)).toBe(2));
  it('giả thuyết đúng (tổng số lẻ) và Goldbach: không có phản ví dụ trong phạm vi quét', () => {
    expect(firstCounterexample(g('tong-le'), 500)).toBeNull();
    expect(firstCounterexample(g('goldbach'), 2000)).toBeNull();
    expect(g('goldbach').chiTiet(14)).toContain('28 = 5 + 23');
  });
});

describe('domino quy nạp', () => {
  it('đủ hai bước thì mọi quân đổ', () => expect(fallen(6, true, null)).toEqual([true, true, true, true, true, true]));
  it('thiếu bước cơ sở thì không quân nào đổ', () => expect(fallen(4, false, null)).toEqual([false, false, false, false]));
  it('bước quy nạp gãy tại k: các quân sau k đứng yên', () => {
    expect(fallen(6, true, 3)).toEqual([true, true, true, false, false, false]);
    expect(fallen(5, true, 1)).toEqual([true, false, false, false, false]);
  });
  it('bắt đầu từ n0: chỉ số tính từ n0', () => expect(fallen(4, true, 6, 5)).toEqual([true, true, false, false]));
  it('các công thức quy nạp mẫu đúng với n = 1..30', () => {
    for (const c of CONG_THUC_QUY_NAP) for (let n = c.n0; n <= 30; n++) expect(c.check(n), `${c.id} n=${n}`).toBe(true);
  });
});
