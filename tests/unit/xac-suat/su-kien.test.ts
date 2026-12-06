import { describe, it, expect } from 'vitest';
import { SU_KIEN, combine, prob, condProb, isIndependent, outcomes } from '../../../src/components/tuong-tac/xac-suat/lib/su-kien';

const ev = (id: string) => SU_KIEN.find((e) => e.id === id)!;

describe('biến cố trên không gian mẫu hai xúc xắc', () => {
  it('Ω có 36 kết quả', () => expect(outcomes().length).toBe(36));
  it('xác suất cổ điển của các biến cố mẫu', () => {
    expect(prob(ev('tong-8').test)).toBeCloseTo(5 / 36, 12);
    expect(prob(ev('co-mat-6').test)).toBeCloseTo(11 / 36, 12);
    expect(prob(ev('dau-chan').test)).toBeCloseTo(1 / 2, 12);
  });
  it('phép toán hợp, giao, hiệu, đối', () => {
    const A = ev('dau-chan').test, B = ev('tong-8').test;
    expect(prob(combine('giao', A, B))).toBeCloseTo(3 / 36, 12); // (2,6),(4,4),(6,2)
    expect(prob(combine('hop', A, B))).toBeCloseTo((18 + 5 - 3) / 36, 12);
    expect(prob(combine('hieu', A, B))).toBeCloseTo(15 / 36, 12);
    expect(prob(combine('doi', A, B))).toBeCloseTo(1 / 2, 12);
  });
  it('xác suất có điều kiện và độc lập', () => {
    expect(condProb(ev('tong-8').test, ev('dau-chan').test)).toBeCloseTo(3 / 18, 12);
    expect(isIndependent(ev('dau-chan').test, ev('thu-hai-le').test)).toBe(true);
    expect(isIndependent(ev('tong-7').test, ev('dau-chan').test)).toBe(true);
    expect(isIndependent(ev('tong-8').test, ev('dau-chan').test)).toBe(false);
    expect(Number.isNaN(condProb(ev('tong-8').test, () => false))).toBe(true);
  });
});
