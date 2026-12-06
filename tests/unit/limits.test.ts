import { describe, expect, it } from 'vitest';
import { checkDelta, findDeltaMax, findN, tailInBand, probeOffsets } from '../../src/lib/math/limits';

describe('ε–δ', () => {
  const lin = (x: number) => 2 * x + 1;
  it('δ = ε/2 là lớn nhất cho 2x + 1 tại 1', () => {
    expect(checkDelta(lin, 1, 3, 0.2, 0.1).ok).toBe(true);
    expect(checkDelta(lin, 1, 3, 0.2, 0.11).ok).toBe(false);
    expect(findDeltaMax(lin, 1, 3, 0.2)).toBeCloseTo(0.1, 6);
  });
  it('x² tại 2: δ_max = √(4 + ε) − 2 (phía phải quyết định)', () => {
    const eps = 0.5;
    expect(findDeltaMax((x) => x * x, 2, 4, eps)).toBeCloseTo(Math.sqrt(4 + eps) - 2, 6);
  });
  it('bỏ qua điểm a và điểm ngoài miền xác định', () => {
    const hole = (x: number) => (x * x - 1) / (x - 1);
    expect(findDeltaMax(hole, 1, 2, 0.3)).toBeCloseTo(0.3, 6);
    expect(checkDelta(Math.sqrt, 0, 0, 0.1, 0.009, 'phai').ok).toBe(true);
  });
  it('trả null khi L sai hoặc giới hạn không tồn tại', () => {
    const step = (x: number) => (x < 1 ? x : x + 1);
    expect(findDeltaMax(step, 1, 1.5, 0.4)).toBeNull();
    expect(findDeltaMax((x) => Math.sin(1 / x), 0, 0, 0.5)).toBeNull();
    expect(findDeltaMax(lin, 1, 3.5, 0.2)).toBeNull();
  });
  it('giới hạn một phía', () => {
    const step = (x: number) => (x < 1 ? x : x + 1);
    expect(findDeltaMax(step, 1, 2, 0.1, 2, 'phai')).toBeCloseTo(0.1, 6);
    expect(findDeltaMax(step, 1, 1, 0.1, 2, 'trai')).toBeCloseTo(0.1, 6);
  });
  it('điểm thăm dò dày gần 0', () => {
    const ts = probeOffsets(1);
    expect(ts[0]).toBeLessThanOrEqual(1e-9);
    expect(ts.at(-1)).toBe(1);
  });
});

describe('giới hạn dãy', () => {
  it('N nhỏ nhất cho 1/n', () => {
    expect(findN((n) => 1 / n, 0, 0.03)).toBe(34); // 1/n < 0,03 ⇔ n > 33,3
    expect(findN((n) => 1 / n, 0, 0.1)).toBe(11); // 1/10 không < 0,1
  });
  it('null khi phân kỳ', () => {
    expect(findN((n) => (-1) ** n, 1, 0.5, 1000)).toBeNull();
  });
  it('kiểm tra đuôi nằm trong dải', () => {
    expect(tailInBand((n) => 1 / n, 0, 0.1, 11, 1000)).toBe(true);
    expect(tailInBand((n) => 1 / n, 0, 0.1, 10, 1000)).toBe(false);
  });
});
