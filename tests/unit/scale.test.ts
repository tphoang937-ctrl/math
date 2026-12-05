import { describe, expect, it } from 'vitest';
import { makeScale, niceStep, ticks } from '../../src/components/tuong-tac/core/scale';

describe('scale', () => {
  const s = makeScale([-2, 2], [-1, 1], 400, 200);
  it('đổi toạ độ hai chiều', () => {
    expect(s.px(-2)).toBe(0);
    expect(s.px(2)).toBe(400);
    expect(s.py(1)).toBe(0); // trục y hướng lên
    expect(s.py(-1)).toBe(200);
    expect(s.ix(s.px(0.7))).toBeCloseTo(0.7);
    expect(s.iy(s.py(-0.3))).toBeCloseTo(-0.3);
    expect(s.sx(1)).toBe(100);
  });
  it('vạch chia đẹp', () => {
    expect(niceStep(0, 10, 10)).toBe(1);
    expect(niceStep(0, 1, 5)).toBe(0.2);
    expect(ticks(-1, 1, 4)).toEqual([-1, -0.5, 0, 0.5, 1]);
  });
});
