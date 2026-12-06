/** Test thư viện mật độ đồng thời liên tục trên [0; 1]² (src/components/tuong-tac/xac-suat/lib/dong-thoi.ts). */
import { describe, expect, it } from 'vitest';
import { MAT_DO_2, xacSuatMien, momentHaiChieu, hiepPhuongSaiLienTuc, thuoc } from '../../../src/components/tuong-tac/xac-suat/lib/dong-thoi';

const TOL = 1e-4;
const gan = (a: number, b: number, tol = TOL) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('các mật độ mẫu', () => {
  it('mỗi mật độ có tích phân 1 trên [0; 1]² và biên khớp tích phân theo biến kia', () => {
    for (const d of Object.values(MAT_DO_2)) {
      gan(momentHaiChieu(d, () => 1), 1);
      for (const u of [0.15, 0.5, 0.85]) {
        // f_X(u) = ∫ f(u, y) dy, f_Y(u) = ∫ f(x, u) dx (trung điểm 2000 khoảng)
        const n = 2000;
        let sx = 0;
        let sy = 0;
        for (let k = 0; k < n; k++) {
          const v = (k + 0.5) / n;
          sx += d.f(u, v) / n;
          sy += d.f(v, u) / n;
        }
        gan(sx, d.fx(u), 2e-3);
        gan(sy, d.fy(u), 2e-3);
      }
    }
  });
  it('cờ độc lập đúng: f = f_X · f_Y chỉ với mật độ tích', () => {
    expect(MAT_DO_2.tich.docLap).toBe(true);
    expect(MAT_DO_2.tong.docLap).toBe(false);
    expect(MAT_DO_2['tam-giac'].docLap).toBe(false);
  });
});

describe('xác suất của miền', () => {
  it('f = x + y: P(X ≤ a, Y ≤ b) = (a²b + ab²)/2, P(X + Y ≤ t) = t³/3 hoặc t² − t³/3 − 1/3', () => {
    const f = MAT_DO_2.tong;
    gan(xacSuatMien(f, { loai: 'goc', a: 0.5, b: 0.5 }), 0.125);
    gan(xacSuatMien(f, { loai: 'goc', a: 0.3, b: 0.8 }), (0.09 * 0.8 + 0.3 * 0.64) / 2);
    gan(xacSuatMien(f, { loai: 'tong', t: 0.6 }), 0.216 / 3);
    gan(xacSuatMien(f, { loai: 'tong', t: 1.5 }), 2.25 - 3.375 / 3 - 1 / 3);
  });
  it('f = 2 trên 0 ≤ y ≤ x ≤ 1: P(X + Y ≤ t) = t²/2 hoặc 1 − 2(1 − t/2)²; P(X ≤ a, Y ≤ b) = 2ab − b² khi b < a', () => {
    const f = MAT_DO_2['tam-giac'];
    gan(xacSuatMien(f, { loai: 'tong', t: 0.8 }), 0.32);
    gan(xacSuatMien(f, { loai: 'tong', t: 1.4 }), 1 - 2 * 0.3 ** 2);
    gan(xacSuatMien(f, { loai: 'goc', a: 0.7, b: 0.4 }), 2 * 0.28 - 0.16);
    gan(xacSuatMien(f, { loai: 'goc', a: 0.4, b: 0.9 }), 0.16);
  });
  it('f = 4xy: P(X ≤ a, Y ≤ b) = a²b², P(X + Y ≤ t) = t⁴/6 khi t ≤ 1, = 1 khi t = 2', () => {
    const f = MAT_DO_2.tich;
    gan(xacSuatMien(f, { loai: 'goc', a: 0.5, b: 0.8 }), 0.25 * 0.64);
    gan(xacSuatMien(f, { loai: 'tong', t: 0.9 }), 0.9 ** 4 / 6);
    gan(xacSuatMien(f, { loai: 'tong', t: 2 }), 1);
  });
  it('thuoc: điểm biên tính vào miền', () => {
    expect(thuoc({ loai: 'goc', a: 0.5, b: 0.5 }, 0.5, 0.2)).toBe(true);
    expect(thuoc({ loai: 'goc', a: 0.5, b: 0.5 }, 0.51, 0.2)).toBe(false);
    expect(thuoc({ loai: 'tong', t: 1 }, 0.4, 0.6)).toBe(true);
  });
});

describe('hiệp phương sai của mật độ liên tục', () => {
  it('khớp giá trị tính tay', () => {
    gan(momentHaiChieu(MAT_DO_2.tong, (x) => x), 7 / 12);
    gan(hiepPhuongSaiLienTuc(MAT_DO_2.tong), -1 / 144);
    gan(hiepPhuongSaiLienTuc(MAT_DO_2['tam-giac']), 1 / 36);
    gan(hiepPhuongSaiLienTuc(MAT_DO_2.tich), 0);
  });
});
