import { describe, expect, it } from 'vitest';
import {
  trungBinhCot,
  dinhTam,
  hiepPhuongSai,
  chuanHoa,
  tuongQuan,
  khoangCach,
  doTuongTuCosin,
  maTranKhoangCach,
  maTranGram,
  pcaHaiChieu,
  haiGocNhinPca,
} from '../../../src/components/tuong-tac/toan-cho-ml/lib/du-lieu';

// Dữ liệu của ví dụ PCA bằng tay trong bài SVD (ĐSTT): x̄ = (4; 3), S = [[5, 2], [2, 2]], λ = 6 và 1.
const X5: [number, number][] = [
  [1, 1],
  [3, 3],
  [4, 3],
  [5, 5],
  [7, 3],
];

describe('thống kê mô tả dạng ma trận', () => {
  it('vectơ trung bình và ma trận đã định tâm', () => {
    expect(trungBinhCot(X5)).toEqual([4, 3]);
    const Xc = dinhTam(X5);
    expect(Xc[0]).toEqual([-3, -2]);
    expect(trungBinhCot(Xc)).toEqual([0, 0]);
  });
  it('ma trận hiệp phương sai chia n − 1', () => {
    const S = hiepPhuongSai(X5);
    expect(S[0][0]).toBeCloseTo(5);
    expect(S[0][1]).toBeCloseTo(2);
    expect(S[1][0]).toBeCloseTo(2);
    expect(S[1][1]).toBeCloseTo(2);
  });
  it('chuẩn hoá: mỗi cột trung bình 0, độ lệch chuẩn 1; tương quan nằm trong [−1; 1]', () => {
    const Z = chuanHoa(X5);
    const Sz = hiepPhuongSai(Z);
    expect(Sz[0][0]).toBeCloseTo(1);
    expect(Sz[1][1]).toBeCloseTo(1);
    const R = tuongQuan(X5);
    expect(R[0][1]).toBeCloseTo(2 / Math.sqrt(10));
    expect(Sz[0][1]).toBeCloseTo(R[0][1]);
  });
  it('cột hằng: chuẩn hoá không chia cho 0 (giữ cột bằng 0)', () => {
    const Z = chuanHoa([
      [1, 2],
      [3, 2],
    ]);
    expect(Z.every((h) => Number.isFinite(h[1]) && h[1] === 0)).toBe(true);
  });
  it('cột hằng: hệ số tương quan với cột đó không xác định (NaN), không ghi 0 hay 1', () => {
    const R = tuongQuan([
      [1, 2],
      [3, 2],
      [4, 2],
    ]);
    expect(R[0][0]).toBeCloseTo(1);
    expect(Number.isNaN(R[0][1])).toBe(true);
    expect(Number.isNaN(R[1][0])).toBe(true);
    expect(Number.isNaN(R[1][1])).toBe(true);
  });
});

describe('khoảng cách và độ tương tự', () => {
  it('khoảng cách Euclid và cosin', () => {
    expect(khoangCach([1, 2], [4, 6])).toBeCloseTo(5);
    expect(doTuongTuCosin([1, 0], [0, 3])).toBeCloseTo(0);
    expect(doTuongTuCosin([1, 1], [2, 2])).toBeCloseTo(1);
    expect(doTuongTuCosin([1, 2], [-2, -4])).toBeCloseTo(-1);
  });
  it('ma trận khoảng cách tính qua ma trận Gram: D²ᵢⱼ = Gᵢᵢ + Gⱼⱼ − 2Gᵢⱼ', () => {
    const G = maTranGram(X5);
    expect(G[0][1]).toBe(1 * 3 + 1 * 3);
    const D = maTranKhoangCach(X5);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        expect(D[i][j]).toBeCloseTo(khoangCach(X5[i], X5[j]), 10);
        expect(D[i][j] ** 2).toBeCloseTo(G[i][i] + G[j][j] - 2 * G[i][j], 10);
      }
  });
});

describe('PCA hai chiều', () => {
  it('trị riêng, hướng PC1 và tỉ lệ phương sai', () => {
    const p = pcaHaiChieu(X5);
    expect(p.lambda[0]).toBeCloseTo(6);
    expect(p.lambda[1]).toBeCloseTo(1);
    const [u, v] = p.huong[0];
    expect(Math.abs(u * 1 + v * -2)).toBeLessThan(1e-9); // PC1 ∥ (2; 1)
    expect(p.tiLe).toBeCloseTo(6 / 7);
  });
  it('dữ liệu đẳng hướng (S = cI): mọi hướng như nhau, không lỗi', () => {
    const p = pcaHaiChieu([
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]);
    expect(p.lambda[0]).toBeCloseTo(p.lambda[1]);
    expect(Math.hypot(...p.huong[0])).toBeCloseTo(1);
  });
  it('hai góc nhìn: phương sai giữ lại + sai số tái tạo = tổng phương sai, với mọi hướng', () => {
    for (const goc of [0, 0.3, 1, 2, 2.9]) {
      const w: [number, number] = [Math.cos(goc), Math.sin(goc)];
      const g = haiGocNhinPca(X5, w);
      expect(g.phuongSai + g.saiSo).toBeCloseTo(7);
      expect(g.tongPhuongSai).toBeCloseTo(7);
      expect(g.phuongSai).toBeLessThanOrEqual(6 + 1e-9);
    }
    const tot = haiGocNhinPca(X5, [2 / Math.sqrt(5), 1 / Math.sqrt(5)]);
    expect(tot.phuongSai).toBeCloseTo(6);
    expect(tot.saiSo).toBeCloseTo(1);
    // điểm số trên PC1 của ví dụ: (−8, −2, 0, 4, 6)/√5
    expect(tot.diemSo.map((t) => t * Math.sqrt(5))).toEqual([-8, -2, 0, 4, 6].map((t) => expect.closeTo(t, 9)));
  });
  it('hướng w không cần chuẩn hoá trước', () => {
    const a = haiGocNhinPca(X5, [2, 1]);
    expect(a.phuongSai).toBeCloseTo(6);
  });
});
