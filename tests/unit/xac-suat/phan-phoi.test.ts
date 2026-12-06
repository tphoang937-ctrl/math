/**
 * Đối chiếu hàm phân phối, phân vị với giá trị chuẩn (tính bằng SciPy 1.13, ghi lại ở đây).
 * Bảng tra trong bài học được sinh từ các hàm này, nên test này là "bảng tra chuẩn".
 */
import { describe, it, expect } from 'vitest';
import {
  normalCdf, normalPdf, normalQuantile, laplace,
  tCdf, tQuantile, chi2Cdf, chi2Quantile, fCdf, fQuantile,
  gammaP, betaI,
  poissonPmf, poissonCdf, geometricPmf, geometricCdf, hypergeomPmf, hypergeomCdf,
  binomialPmf, binomialCdf, expCdf, uniformCdf,
} from '../../../src/components/tuong-tac/xac-suat/lib/phan-phoi';

const close = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('phân phối chuẩn', () => {
  it('Φ khớp giá trị chuẩn', () => {
    close(normalCdf(1.96), 0.9750021);
    close(normalCdf(1), 0.84134475);
    close(normalCdf(-1.645), 0.04998491);
    close(normalCdf(3), 0.9986501);
    close(normalCdf(18.5, 18, 0.25), normalCdf(2));
  });
  it('mật độ chuẩn tắc tại 0 là 1/√(2π)', () => close(normalPdf(0), 1 / Math.sqrt(2 * Math.PI), 1e-12));
  it('hàm Laplace φ₀(x) = Φ(x) − 1/2 khớp bảng trong đề thi', () => {
    expect(laplace(1.96).toFixed(4)).toBe('0.4750');
    expect(laplace(2).toFixed(4)).toBe('0.4772');
    expect(laplace(0.5).toFixed(4)).toBe('0.1915');
    expect(laplace(1.5).toFixed(4)).toBe('0.4332');
    expect(laplace(1.8).toFixed(4)).toBe('0.4641');
    close(laplace(-1), -laplace(1), 1e-12);
  });
  it('phân vị chuẩn', () => {
    close(normalQuantile(0.975), 1.95996398);
    close(normalQuantile(0.95), 1.64485363);
    close(normalQuantile(0.995), 2.5758293);
    close(normalQuantile(0.5), 0);
    close(normalQuantile(0.01), -2.32634787);
    for (const p of [1e-6, 0.02, 0.3, 0.7, 0.999]) close(normalCdf(normalQuantile(p)), p, 1e-9);
  });
});

describe('hàm gamma, beta không đầy đủ (chuẩn hoá)', () => {
  it('P(a, x) và I_x(a, b)', () => {
    close(gammaP(2.5, 1.7), 0.3614300768962048);
    close(betaI(2, 3, 0.4), 0.5248);
    close(gammaP(1, 2), 1 - Math.exp(-2), 1e-12);
    expect(gammaP(3, 0)).toBe(0);
    expect(betaI(2, 2, 1)).toBe(1);
  });
});

describe('Student, khi bình phương, Fisher', () => {
  it('phân vị Student', () => {
    close(tQuantile(0.975, 1), 12.70620474, 1e-5);
    close(tQuantile(0.975, 5), 2.57058184);
    close(tQuantile(0.975, 10), 2.22813885);
    close(tQuantile(0.975, 30), 2.04227246);
    close(tQuantile(0.95, 20), 1.72471824);
    close(tQuantile(0.025, 10), -2.22813885);
  });
  it('hàm phân phối Student (kết quả SPSS One-Sample T Test: t = 2,765; df = 99)', () => {
    close(tCdf(2.765, 99), 0.99660468);
    close(2 * (1 - tCdf(2.765, 99)), 0.00679065);
    close(tCdf(0, 7), 0.5, 1e-12);
  });
  it('khi bình phương', () => {
    close(chi2Quantile(0.95, 1), 3.84145882);
    close(chi2Quantile(0.95, 10), 18.30703805);
    close(chi2Quantile(0.05, 10), 3.94029914);
    close(chi2Quantile(0.975, 20), 34.16960690);
    close(chi2Cdf(5, 3), 0.82820286);
    close(1 - chi2Cdf(19.779, 1), 8.693257871e-6, 1e-9);
  });
  it('Fisher', () => {
    close(fQuantile(0.95, 3, 10), 3.70826482);
    close(fCdf(2, 5, 7), 0.80432676);
  });
});

describe('phân phối rời rạc', () => {
  it('Poisson', () => {
    close(poissonPmf(10, 25), 0.000364985, 1e-9);
    close(poissonCdf(3, 2.5), 0.75757613);
    expect(poissonPmf(-1, 2)).toBe(0);
    expect(poissonPmf(1.5, 2)).toBe(0);
  });
  it('hình học (số lần thử tới lần thành công đầu tiên, k ≥ 1)', () => {
    close(geometricPmf(3, 0.2), 0.128, 1e-12);
    close(geometricCdf(3, 0.2), 0.488, 1e-12);
    expect(geometricPmf(0, 0.2)).toBe(0);
  });
  it('siêu bội H(N, K, n): N phần tử, K "tốt", lấy n', () => {
    close(hypergeomPmf(2, 20, 5, 4), 0.21671827);
    close(hypergeomCdf(1, 20, 5, 4), 0.75128999);
    expect(hypergeomPmf(5, 20, 5, 4)).toBe(0);
  });
  it('nhị thức', () => {
    close(binomialPmf(5, 10, 0.5), 252 / 1024, 1e-12);
    close(binomialCdf(10, 10, 0.3), 1, 1e-12);
    close(binomialCdf(2, 5, 0.5), 16 / 32, 1e-12);
  });
});

describe('phân phối liên tục cơ bản', () => {
  it('mũ: tuổi thọ trung bình 5 năm, bảo hành 1 năm', () => close(expCdf(1, 1 / 5), 0.18126925));
  it('đều', () => {
    expect(uniformCdf(2, 0, 4)).toBe(0.5);
    expect(uniformCdf(-1, 0, 4)).toBe(0);
    expect(uniformCdf(9, 0, 4)).toBe(1);
  });
});
