import { describe, it, expect } from 'vitest';
import { createRng, sampleNormal, sampleExp, sampleDiscrete, sampleBernoulli, sampleBinomial, samplePoisson, sampleMany } from '../../../src/components/tuong-tac/xac-suat/lib/ngau-nhien';

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const variance = (xs: number[]) => {
  const m = mean(xs);
  return xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1);
};

describe('bộ sinh số ngẫu nhiên có hạt giống', () => {
  it('cùng hạt giống cho cùng dãy, khác hạt giống cho dãy khác', () => {
    const a = createRng(42), b = createRng(42), c = createRng(43);
    const xa = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(xa);
    expect(Array.from({ length: 5 }, c)).not.toEqual(xa);
  });
  it('giá trị nằm trong [0, 1) và gần đều', () => {
    const r = createRng(1);
    const xs = Array.from({ length: 20000 }, r);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
    expect(Math.abs(mean(xs) - 0.5)).toBeLessThan(0.01);
    expect(Math.abs(variance(xs) - 1 / 12)).toBeLessThan(0.005);
  });
});

describe('sinh mẫu theo phân phối', () => {
  it('chuẩn N(10, 2²)', () => {
    const r = createRng(7);
    const xs = sampleMany(() => sampleNormal(r, 10, 2), 20000);
    expect(Math.abs(mean(xs) - 10)).toBeLessThan(0.05);
    expect(Math.abs(variance(xs) - 4)).toBeLessThan(0.15);
  });
  it('mũ Exp(λ = 0,5) có trung bình 2', () => {
    const r = createRng(8);
    const xs = sampleMany(() => sampleExp(r, 0.5), 20000);
    expect(Math.abs(mean(xs) - 2)).toBeLessThan(0.06);
  });
  it('rời rạc theo bảng phân phối', () => {
    const r = createRng(9);
    const xs = sampleMany(() => sampleDiscrete(r, [1, 2, 3], [0.2, 0.5, 0.3]), 20000);
    expect(Math.abs(xs.filter((x) => x === 2).length / 20000 - 0.5)).toBeLessThan(0.015);
    expect(new Set(xs)).toEqual(new Set([1, 2, 3]));
  });
  it('Bernoulli, nhị thức, Poisson có kỳ vọng đúng', () => {
    const r = createRng(10);
    expect(Math.abs(mean(sampleMany(() => sampleBernoulli(r, 0.3), 20000)) - 0.3)).toBeLessThan(0.015);
    expect(Math.abs(mean(sampleMany(() => sampleBinomial(r, 20, 0.25), 10000)) - 5)).toBeLessThan(0.1);
    const ps = sampleMany(() => samplePoisson(r, 4), 10000);
    expect(Math.abs(mean(ps) - 4)).toBeLessThan(0.1);
    expect(Math.abs(variance(ps) - 4)).toBeLessThan(0.25);
  });
  it('tái lập được với cùng hạt giống', () => {
    const a = sampleMany(((r) => () => sampleNormal(r))(createRng(5)), 10);
    const b = sampleMany(((r) => () => sampleNormal(r))(createRng(5)), 10);
    expect(a).toEqual(b);
  });
});
