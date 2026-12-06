import { describe, it, expect } from 'vitest';
import { xetNghiem, toanPhan, bayesHauNghiem } from '../../../src/components/tuong-tac/xac-suat/lib/bayes';

describe('công thức toàn phần và Bayes', () => {
  it('toàn phần và hậu nghiệm cho hệ đầy đủ', () => {
    // đề XSTK 2022–2023 câu 1
    const prior = [0.3, 0.2, 0.5];
    const like = [21 / 45, 36 / 45, 28 / 45];
    expect(toanPhan(prior, like)).toBeCloseTo(11 / 18, 12);
    const post = bayesHauNghiem(prior, like);
    expect(post[2]).toBeCloseTo(14 / 27.5, 12);
    expect(post.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });
  it('xét nghiệm: tỉ lệ bệnh 1%, độ nhạy 99%, độ đặc hiệu 95%', () => {
    const r = xetNghiem(0.01, 0.99, 0.95);
    expect(r.pDuong).toBeCloseTo(0.01 * 0.99 + 0.99 * 0.05, 12);
    expect(r.ppv).toBeCloseTo(0.0099 / 0.0594, 12); // ≈ 0,1667
    expect(r.npv).toBeCloseTo((0.99 * 0.95) / (1 - 0.0594), 12);
    expect(r.o.benhDuong + r.o.benhAm + r.o.khoeDuong + r.o.khoeAm).toBeCloseTo(1, 12);
  });
  it('hệ không hợp lệ thì báo lỗi', () => {
    expect(() => toanPhan([0.5, 0.4], [0.1, 0.2])).toThrow();
  });
});
