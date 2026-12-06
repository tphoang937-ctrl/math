import { describe, it, expect } from 'vitest';
import { simulateBernoulli, runningMean } from '../../../src/components/tuong-tac/xac-suat/lib/mo-phong';

describe('mô phỏng tần suất', () => {
  it('trung bình chạy', () => {
    expect(runningMean([1, 0, 1, 1])).toEqual([1, 0.5, 2 / 3, 0.75]);
    expect(runningMean([])).toEqual([]);
  });
  it('tung Bernoulli có hạt giống: tái lập được, chỉ gồm 0 và 1', () => {
    const a = simulateBernoulli(123, 0.5, 50);
    expect(simulateBernoulli(123, 0.5, 50)).toEqual(a);
    expect(a.every((x) => x === 0 || x === 1)).toBe(true);
    expect(simulateBernoulli(124, 0.5, 50)).not.toEqual(a);
  });
  it('tần suất sau nhiều lần tung gần xác suất', () => {
    const f = runningMean(simulateBernoulli(7, 1 / 6, 20000));
    expect(Math.abs(f[f.length - 1]! - 1 / 6)).toBeLessThan(0.01);
  });
  it('kéo dài mô phỏng giữ nguyên các lần tung cũ (cùng hạt giống)', () => {
    expect(simulateBernoulli(9, 0.3, 200).slice(0, 100)).toEqual(simulateBernoulli(9, 0.3, 100));
  });
});
