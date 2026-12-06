/** Test thư viện vectơ ngẫu nhiên rời rạc (src/components/tuong-tac/xac-suat/lib/vecto.ts). */
import { describe, expect, it } from 'vitest';
import {
  bienX,
  bienY,
  docLap,
  kyVongTich,
  hiepPhuongSai,
  heSoTuongQuan,
  dieuKienYTheoX,
  phanPhoiTong,
  mauChuanHaiChieu,
  tuongQuanMau,
  type BangDongThoi,
} from '../../../src/components/tuong-tac/xac-suat/lib/vecto';

// Bảng mẫu: X ∈ {0, 1}, Y ∈ {0, 1, 2}
const B: BangDongThoi = {
  x: [0, 1],
  y: [0, 1, 2],
  p: [
    [0.1, 0.2, 0.1],
    [0.2, 0.1, 0.3],
  ],
};

describe('phân phối biên', () => {
  it('cộng theo hàng và theo cột', () => {
    bienX(B).p.forEach((v, i) => expect(v).toBeCloseTo([0.4, 0.6][i], 12));
    bienY(B).p.forEach((v, j) => expect(v).toBeCloseTo([0.3, 0.3, 0.4][j], 12));
  });
});

describe('docLap', () => {
  it('bảng mẫu không độc lập; bảng tích của hai biên thì độc lập', () => {
    expect(docLap(B)).toBe(false);
    const px = [0.4, 0.6];
    const py = [0.3, 0.3, 0.4];
    const T: BangDongThoi = { x: B.x, y: B.y, p: px.map((a) => py.map((b) => a * b)) };
    expect(docLap(T)).toBe(true);
  });
});

describe('hiệp phương sai và tương quan', () => {
  it('bảng mẫu: E(XY) = 0,7; cov = 0,04; ρ ≈ 0,0962', () => {
    // E(XY) = 1·1·0,1 + 1·2·0,3 = 0,7; EX = 0,6; EY = 0,3 + 0,8 = 1,1
    expect(kyVongTich(B)).toBeCloseTo(0.7, 12);
    expect(hiepPhuongSai(B)).toBeCloseTo(0.7 - 0.6 * 1.1, 12);
    // DX = 0,24; DY = E(Y²) − 1,21 = 1,9 − 1,21 = 0,69
    expect(heSoTuongQuan(B)).toBeCloseTo(0.04 / Math.sqrt(0.24 * 0.69), 12);
  });
  it('không tương quan nhưng không độc lập: Y = X² với X đều trên {−1, 0, 1}', () => {
    const C: BangDongThoi = {
      x: [-1, 0, 1],
      y: [0, 1],
      p: [
        [0, 1 / 3],
        [1 / 3, 0],
        [0, 1 / 3],
      ],
    };
    expect(hiepPhuongSai(C)).toBeCloseTo(0, 12);
    expect(docLap(C)).toBe(false);
  });
});

describe('dieuKienYTheoX', () => {
  it('chia hàng cho xác suất biên', () => {
    const d = dieuKienYTheoX(B, 1);
    d.forEach((v, j) => expect(v).toBeCloseTo([1 / 3, 1 / 6, 1 / 2][j], 12));
  });
});

describe('phanPhoiTong', () => {
  it('Z = X + Y gộp các ô cùng tổng', () => {
    const z = phanPhoiTong(B);
    expect(z.x).toEqual([0, 1, 2, 3]);
    z.p.forEach((v, k) => expect(v).toBeCloseTo([0.1, 0.4, 0.2, 0.3][k], 12));
  });
});

describe('mauChuanHaiChieu', () => {
  it('cùng hạt giống cho cùng mẫu; tương quan mẫu gần ρ', () => {
    const a = mauChuanHaiChieu(5, 0.7, 2000);
    expect(a).toEqual(mauChuanHaiChieu(5, 0.7, 2000));
    expect(a.length).toBe(2000);
    expect(tuongQuanMau(a)).toBeGreaterThan(0.65);
    expect(tuongQuanMau(a)).toBeLessThan(0.75);
    const b = mauChuanHaiChieu(9, -0.3, 2000);
    expect(tuongQuanMau(b)).toBeGreaterThan(-0.36);
    expect(tuongQuanMau(b)).toBeLessThan(-0.24);
  });
  it('tuongQuanMau của các điểm thẳng hàng bằng ±1', () => {
    expect(tuongQuanMau([[0, 1], [1, 3], [2, 5]])).toBeCloseTo(1, 12);
    expect(tuongQuanMau([[0, 1], [1, -1], [2, -3]])).toBeCloseTo(-1, 12);
  });
});
