/** Đặc trưng mẫu (src/components/tuong-tac/thong-ke/lib/mo-ta.ts); giá trị đối chiếu tính bằng scipy/numpy. */
import { describe, expect, it } from 'vitest';
import {
  trungBinh,
  phuongSaiMau,
  doLechChuan,
  trungVi,
  mot,
  phanVi,
  doLech,
  doNhon,
  seDoLech,
  seDoNhon,
  heSoBienThien,
  hopRau,
  bangTanSo,
  saiSoChuan,
  moTa,
} from '../../../src/components/tuong-tac/thong-ke/lib/mo-ta';

const A = [2, 4, 4, 5, 7, 8, 9, 10, 12, 30];
const B = [12, 15, 9, 18, 15, 21, 11, 15];

describe('xu thế trung tâm và độ phân tán', () => {
  it('trung bình, phương sai mẫu (chia n − 1), độ lệch chuẩn', () => {
    expect(trungBinh(A)).toBeCloseTo(9.1, 12);
    expect(phuongSaiMau(A)).toBeCloseTo(63.4333333333, 8);
    expect(doLechChuan(A)).toBeCloseTo(7.964504588, 8);
    expect(phuongSaiMau(B)).toBeCloseTo(14.857142857, 8);
  });
  it('trung vị với n chẵn, n lẻ; mốt (có thể nhiều mốt)', () => {
    expect(trungVi(A)).toBe(7.5);
    expect(trungVi([3, 1, 2])).toBe(2);
    expect(mot(A)).toEqual([4]);
    expect(mot([1, 1, 2, 2, 3])).toEqual([1, 2]);
  });
  it('phân vị theo cách của SPSS (vị trí (n + 1)p, nội suy tuyến tính)', () => {
    expect(phanVi(A, 0.25)).toBeCloseTo(4, 12);
    expect(phanVi(A, 0.75)).toBeCloseTo(10.5, 12);
    expect(phanVi(A, 0.1)).toBeCloseTo(2.2, 12);
    expect(phanVi(B, 0.25)).toBeCloseTo(11.25, 12);
    expect(phanVi(B, 0.75)).toBeCloseTo(17.25, 12);
    expect(phanVi(A, 0.01)).toBe(2);
    expect(phanVi(A, 0.99)).toBe(30);
  });
  it('hệ số biến thiên', () => {
    expect(heSoBienThien(A)).toBeCloseTo(0.8752202844, 8);
  });
  it('sai số chuẩn của trung bình S/√n', () => {
    expect(saiSoChuan(22.749, 100)).toBeCloseTo(2.2749, 10);
  });
});

describe('độ lệch, độ nhọn theo công thức SPSS (G1, G2)', () => {
  it('khớp scipy bias=False', () => {
    expect(doLech(A)).toBeCloseTo(2.323465905, 7);
    expect(doNhon(A)).toBeCloseTo(6.241602963, 7);
    expect(doLech(B)).toBeCloseTo(0.3093290418, 7);
    expect(doNhon(B)).toBeCloseTo(-0.1788831361, 7);
  });
  it('sai số chuẩn của độ lệch, độ nhọn: n = 100 cho .241 và .478 như bảng Descriptives', () => {
    expect(seDoLech(100)).toBeCloseTo(0.2414, 4);
    expect(seDoNhon(100)).toBeCloseTo(0.4783, 3);
  });
});

describe('biểu đồ hộp và bảng tần số', () => {
  it('rào 1,5·IQR, râu tới điểm xa nhất còn trong rào, giá trị ngoại lai', () => {
    const h = hopRau(A);
    expect(h.q1).toBe(4);
    expect(h.q3).toBe(10.5);
    expect(h.iqr).toBe(6.5);
    expect(h.raoTren).toBeCloseTo(20.25, 12);
    expect(h.rauTren).toBe(12);
    expect(h.rauDuoi).toBe(2);
    expect(h.ngoaiLai).toEqual([30]);
  });
  it('bảng tần số: giá trị tăng dần, tần số, tần suất, tần suất tích luỹ', () => {
    const t = bangTanSo([3, 1, 3, 2, 3]);
    expect(t.map((d) => d.gia_tri)).toEqual([1, 2, 3]);
    expect(t.map((d) => d.tan_so)).toEqual([1, 1, 3]);
    expect(t[2]!.tan_suat).toBeCloseTo(0.6, 12);
    expect(t[1]!.tich_luy).toBeCloseTo(0.4, 12);
  });
  it('moTa gom đủ các dòng của bảng Descriptives', () => {
    const m = moTa(A);
    expect(m.n).toBe(10);
    expect(m.min).toBe(2);
    expect(m.max).toBe(30);
    expect(m.khoang).toBe(28);
    expect(m.se).toBeCloseTo(7.964504588 / Math.sqrt(10), 8);
  });
});
