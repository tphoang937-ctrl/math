/**
 * Đối chiếu bằng số các đáp số trong ba bài Tích vô hướng, Trực giao hoá, Bình phương tối thiểu
 * và hai câu Thực chiến (cơ sở trực chuẩn của không gian con), tính lại bằng thư viện euclid.
 */
import { describe, expect, it } from 'vitest';
import {
  binhPhuongToiThieuPS,
  chieuLenKhongGian,
  chieuLenVecto,
  chuan,
  gocGiua,
  gramSchmidt,
  gramSchmidtPS,
  hoiQuyDon,
  tichVoHuong,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/euclid';
import { ps, toText } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

const P = (...xs: number[]) => xs.map((x) => ps(x));
const txt = (v: { t: bigint; m: bigint }[]) => v.map(toText);
const A = (rows: number[][]) => rows.map((r) => r.map((x) => ps(x)));

describe('Tích vô hướng, độ dài và góc', () => {
  it('ví dụ và bài tập 1–5', () => {
    expect(tichVoHuong([1, 2, 2], [2, -1, 2])).toBe(4);
    expect((gocGiua([1, 2, 2], [2, -1, 2]) * 180) / Math.PI).toBeCloseTo(63.61, 1);
    expect(tichVoHuong([1, -2, 3], [4, 0, -1])).toBe(1);
    expect(chuan([2, -1, 2, 4])).toBe(5);
    expect(tichVoHuong([1, 2, 2], [2, 3, -4])).toBe(0);
    expect(gocGiua([1, 0, 1], [0, 1, 1])).toBeCloseTo(Math.PI / 3);
  });
  it('bài 6: khoảng cách tới đường thẳng 5√5/3', () => {
    const r = chieuLenVecto([3, 1, 2], [1, 2, -2]);
    expect(chuan(r.vuongGoc)).toBeCloseTo((5 * Math.sqrt(5)) / 3);
  });
  it('ví dụ cosine văn bản', () => {
    expect(Math.cos(gocGiua([2, 1, 0, 1], [4, 2, 0, 2]))).toBeCloseTo(1);
    expect(Math.cos(gocGiua([2, 1, 0, 1], [0, 1, 3, 0]))).toBeCloseTo(1 / Math.sqrt(60));
  });
  it('bài 8: ‖u − v‖ = √14 với một cặp cụ thể có ‖u‖ = 3, ‖v‖ = 4, ⟨u, v⟩ = 11/2', () => {
    const u = [3, 0];
    const v = [11 / 6, Math.sqrt(16 - (11 / 6) ** 2)];
    expect(chuan([u[0]! + v[0]!, u[1]! + v[1]!])).toBeCloseTo(6);
    expect(chuan([u[0]! - v[0]!, u[1]! - v[1]!])).toBeCloseTo(Math.sqrt(14));
  });
});

describe('Trực giao hoá', () => {
  it('ví dụ Gram–Schmidt và bài 5', () => {
    expect(txt(gramSchmidtPS([P(1, 1, 0), P(1, 0, 1), P(0, 1, 1)]).truc[2]!)).toEqual(['−2/3', '2/3', '2/3']);
    const r = gramSchmidtPS([P(1, 2, 2), P(-1, 0, 2), P(0, 0, 1)]);
    expect(r.truc.map(txt)).toEqual([
      ['1', '2', '2'],
      ['−4/3', '−2/3', '4/3'],
      ['2/9', '−2/9', '1/9'],
    ]);
  });
  it('ví dụ chiếu lên mặt phẳng; bài 3 và bài 7 (khoảng cách)', () => {
    expect(chieuLenKhongGian([[1, 1, 1], [0, 1, 2]], [6, 0, 0]).khoangCach).toBeCloseTo(Math.sqrt(6));
    expect(chieuLenKhongGian([[1, 1, 0], [1, -1, 1]], [2, 0, 3]).khoangCach).toBeCloseTo((2 * Math.sqrt(6)) / 3);
    const r = chieuLenKhongGian([[1, 0, 1], [1, 1, 0]], [1, 2, 3]);
    expect(r.khoangCach).toBeCloseTo((4 * Math.sqrt(3)) / 3);
    expect(r.hinhChieu[0]).toBeCloseTo(7 / 3);
    expect(r.hinhChieu[1]).toBeCloseTo(2 / 3);
    expect(r.hinhChieu[2]).toBeCloseTo(5 / 3);
  });
  it('bài 2: toạ độ thứ hai 3√2; bài 4: x = Qᵀb = (5, 1, 1)', () => {
    expect(tichVoHuong([4, -2], [1 / Math.SQRT2, -1 / Math.SQRT2])).toBeCloseTo(3 * Math.SQRT2);
    const Q = [
      [1, 2, 2],
      [2, 1, -2],
      [2, -2, 1],
    ].map((h) => h.map((x) => x / 3));
    const x = [0, 1, 2].map((j) => Q.reduce((s, h, i) => s + h[j]! * 3, 0));
    expect(x.map((t) => Math.round(t * 1e9) / 1e9)).toEqual([5, 1, 1]);
  });
  it('ví dụ QR: r₂₂ = √6/2', () => {
    const { trucChuan } = gramSchmidt([
      [1, 1, 0],
      [1, 0, 1],
    ]);
    expect(tichVoHuong([1, 0, 1], trucChuan[1]!)).toBeCloseTo(Math.sqrt(6) / 2);
  });
  it('bài 9–10: đa thức trên [0; 1], ‖x² − x + 1/6‖² = 1/180 (tích phân số)', () => {
    const N = 20000;
    let s = 0;
    for (let k = 0; k < N; k++) {
      const x = (k + 0.5) / N;
      s += (x * x - x + 1 / 6) ** 2 / N;
    }
    expect(s).toBeCloseTo(1 / 180, 7);
  });
});

describe('Thực chiến: cơ sở trực chuẩn của H', () => {
  it('H = {a − 2c = 0; b − c + 2d = 0}: u₂ tỉ lệ (2, −5, 1, 3)', () => {
    const r = gramSchmidtPS([P(2, 1, 1, 0), P(0, -2, 0, 1)]);
    expect(txt(r.truc[1]!)).toEqual(['2/3', '−5/3', '1/3', '1']);
    expect(r.binhPhuongChuan.map(toText)).toEqual(['6', '13/3']);
  });
  it('H = {a − 2b = 0; c − d = 0}: hai vectơ cơ sở đã trực giao', () => {
    const r = gramSchmidtPS([P(2, 1, 0, 0), P(0, 0, 1, 1)]);
    expect(txt(r.truc[1]!)).toEqual(['0', '0', '1', '1']);
  });
});

describe('Bình phương tối thiểu', () => {
  it('ví dụ ba điểm và bài 3, 5', () => {
    const r = binhPhuongToiThieuPS(A([[1, 1], [1, 2], [1, 3]]), P(1, 2, 2))!;
    expect(txt(r.x)).toEqual(['2/3', '1/2']);
    expect(toText(r.binhPhuongSaiSo)).toBe('1/6');
  });
  it('ví dụ hồi quy bốn điểm, bài 4', () => {
    const r = hoiQuyDon([1, 2, 3, 4], [1, 3, 2, 5])!;
    expect(r.a).toBeCloseTo(0);
    expect(r.b).toBeCloseTo(1.1);
    expect(r.sse).toBeCloseTo(2.7);
    expect(r.r2).toBeCloseTo(30.25 / 43.75);
    const r4 = hoiQuyDon([0, 1, 2, 3], [1, 3, 4, 4])!;
    expect(r4.a + 4 * r4.b).toBeCloseTo(5.5);
  });
  it('ví dụ parabol và bài 6', () => {
    const X = A([[1, -1, 1], [1, 0, 0], [1, 1, 1], [1, 2, 4]]);
    const r1 = binhPhuongToiThieuPS(X, P(2, 1, 0, 4))!;
    expect(txt(r1.x)).toEqual(['1/4', '−3/4', '5/4']);
    expect(toText(r1.binhPhuongSaiSo)).toBe('5/4');
    const r2 = binhPhuongToiThieuPS(X, P(3, 1, 1, 5))!;
    expect(txt(r2.x)).toEqual(['7/10', '−9/10', '3/2']);
  });
  it('bài 7 (qua gốc) và ví dụ, bài 8 (mô hình mũ)', () => {
    expect(txt(binhPhuongToiThieuPS(A([[1], [2], [3]]), P(2, 3, 7))!.x)).toEqual(['29/14']);
    expect(hoiQuyDon([0, 1, 2], [0, 1, 3])!.b).toBeCloseTo(1.5);
    expect(hoiQuyDon([0, 1, 2], [0, 2, 3].map((z) => z + Math.log(2)))!.b).toBeCloseTo(1.5);
  });
  it('ví dụ cột phụ thuộc: AᵀA suy biến nhưng hình chiếu duy nhất', () => {
    expect(binhPhuongToiThieuPS(A([[1, 2], [2, 4]]), P(1, 3))).toBeNull();
    const p = chieuLenKhongGian([[1, 2], [2, 4]], [1, 3]).hinhChieu;
    expect(p[0]).toBeCloseTo(7 / 5);
    expect(p[1]).toBeCloseTo(14 / 5);
  });
});
