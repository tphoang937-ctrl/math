import { describe, expect, it } from 'vitest';
import {
  tichVoHuong,
  chuan,
  gocGiua,
  chieuLenVecto,
  gramSchmidt,
  chieuLenKhongGian,
  hoiQuyDon,
  tongBinhPhuongSaiSo,
  tichVoHuongPS,
  gramSchmidtPS,
  binhPhuongToiThieuPS,
  chieuLenKhongGianPS,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/euclid';
import { ps, toText, type PhanSo } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

const v = (...xs: (number | [number, number])[]): PhanSo[] => xs.map((x) => (Array.isArray(x) ? ps(x[0], x[1]) : ps(x)));
const txt = (a: PhanSo[]) => a.map(toText);

describe('tích vô hướng, chuẩn, góc (số thực)', () => {
  it('tích vô hướng chính tắc và chuẩn', () => {
    expect(tichVoHuong([1, 2, 3], [4, -5, 6])).toBe(12);
    expect(chuan([3, 4])).toBe(5);
  });
  it('tích vô hướng có trọng số ⟨x, y⟩ = Σ wᵢxᵢyᵢ', () => {
    expect(tichVoHuong([1, 1], [2, 3], [2, 1])).toBe(7);
  });
  it('góc giữa hai vectơ (radian)', () => {
    expect(gocGiua([1, 0], [0, 2])).toBeCloseTo(Math.PI / 2);
    expect(gocGiua([1, 1], [1, 0])).toBeCloseTo(Math.PI / 4);
    expect(gocGiua([1, 0], [-3, 0])).toBeCloseTo(Math.PI);
  });
  it('góc với vectơ không thì không xác định (NaN)', () => {
    expect(gocGiua([0, 0], [1, 2])).toBeNaN();
  });
  it('không vượt quá [−1, 1] khi làm tròn (Cauchy–Schwarz)', () => {
    expect(gocGiua([0.1, 0.2, 0.3], [0.2, 0.4, 0.6])).toBe(0);
  });
});

describe('chiếu lên một vectơ', () => {
  it('hình chiếu, hệ số và phần vuông góc', () => {
    const r = chieuLenVecto([2, 3], [4, 0]);
    expect(r.heSo).toBeCloseTo(0.5);
    expect(r.hinhChieu).toEqual([2, 0]);
    expect(r.vuongGoc).toEqual([0, 3]);
    expect(r.doDaiCoDau).toBeCloseTo(2);
  });
  it('độ dài có dấu âm khi góc tù', () => {
    expect(chieuLenVecto([-1, 1], [2, 0]).doDaiCoDau).toBeCloseTo(-1);
  });
  it('chiếu lên vectơ không báo lỗi', () => {
    expect(() => chieuLenVecto([1, 1], [0, 0])).toThrow(/vectơ không/);
  });
});

describe('Gram–Schmidt (số thực)', () => {
  it('ba vectơ độc lập trong ℝ³ thành cơ sở trực chuẩn', () => {
    const { truc, trucChuan, phuThuoc } = gramSchmidt([
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ]);
    expect(phuThuoc).toEqual([]);
    expect(truc[1]).toEqual([0.5, -0.5, 1]);
    for (let i = 0; i < 3; i++) {
      expect(chuan(trucChuan[i]!)).toBeCloseTo(1);
      for (let j = 0; j < i; j++) expect(tichVoHuong(trucChuan[i]!, trucChuan[j]!)).toBeCloseTo(0);
    }
  });
  it('bỏ qua vectơ phụ thuộc và ghi lại chỉ số của nó', () => {
    const r = gramSchmidt([
      [1, 2, 0],
      [2, 4, 0],
      [0, 0, 3],
    ]);
    expect(r.phuThuoc).toEqual([1]);
    expect(r.trucChuan).toHaveLength(2);
  });
});

describe('chiếu lên không gian con (số thực)', () => {
  it('chiếu b lên mặt phẳng z = 0 sinh bởi e₁, (1, 1, 0)', () => {
    const r = chieuLenKhongGian([
      [1, 0, 0],
      [1, 1, 0],
    ], [3, -2, 5]);
    expect(r.hinhChieu.map((x) => +x.toFixed(10))).toEqual([3, -2, 0]);
    expect(r.saiSo.map((x) => +x.toFixed(10))).toEqual([0, 0, 5]);
    expect(r.khoangCach).toBeCloseTo(5);
  });
  it('phần sai số vuông góc với từng vectơ sinh', () => {
    const A = [
      [1, 1, 1],
      [0, 1, 2],
    ];
    const r = chieuLenKhongGian(A, [6, 0, 0]);
    for (const a of A) expect(tichVoHuong(a, r.saiSo)).toBeCloseTo(0);
    expect(r.hinhChieu.map((x) => +x.toFixed(10))).toEqual([5, 2, -1]);
  });
});

describe('hồi quy tuyến tính đơn', () => {
  it('đường y = a + bx khớp dữ liệu (0, 6), (1, 0), (2, 0)', () => {
    const r = hoiQuyDon([0, 1, 2], [6, 0, 0]);
    expect(r!.a).toBeCloseTo(5);
    expect(r!.b).toBeCloseTo(-3);
    expect(r!.sse).toBeCloseTo(6);
    expect(r!.r2).toBeCloseTo(0.75);
  });
  it('mọi xᵢ bằng nhau thì không xác định (null)', () => {
    expect(hoiQuyDon([2, 2, 2], [1, 2, 3])).toBeNull();
  });
  it('tổng bình phương sai số của một đường tuỳ ý không nhỏ hơn của đường hồi quy', () => {
    const x = [1, 2, 3, 4];
    const y = [1, 3, 2, 5];
    const r = hoiQuyDon(x, y)!;
    expect(tongBinhPhuongSaiSo(x, y, r.a, r.b)).toBeCloseTo(r.sse);
    expect(tongBinhPhuongSaiSo(x, y, 0, 1)).toBeGreaterThan(r.sse);
    expect(tongBinhPhuongSaiSo(x, y, r.a + 0.1, r.b)).toBeGreaterThan(r.sse);
  });
});

describe('tính chính xác bằng phân số', () => {
  it('tích vô hướng phân số', () => {
    expect(toText(tichVoHuongPS(v(1, [1, 2]), v(2, 4)))).toBe('4');
  });
  it('Gram–Schmidt chính xác (chưa chuẩn hoá) và bình phương độ dài', () => {
    const r = gramSchmidtPS([v(1, 1, 0), v(1, 0, 1), v(0, 1, 1)]);
    expect(r.truc.map(txt)).toEqual([
      ['1', '1', '0'],
      ['1/2', '−1/2', '1'],
      ['−2/3', '2/3', '2/3'],
    ]);
    expect(r.binhPhuongChuan.map(toText)).toEqual(['2', '3/2', '4/3']);
    expect(r.heSo[2]!.map(toText)).toEqual(['1/2', '1/3']);
  });
  it('chiếu chính xác lên không gian con', () => {
    const r = chieuLenKhongGianPS([v(1, 1, 1), v(0, 1, 2)], v(6, 0, 0));
    expect(txt(r.hinhChieu)).toEqual(['5', '2', '−1']);
    expect(txt(r.saiSo)).toEqual(['1', '−2', '1']);
  });
  it('nghiệm bình phương tối thiểu từ phương trình chuẩn', () => {
    // A có các cột (1,1,1) và (0,1,2); b = (6,0,0)
    const r = binhPhuongToiThieuPS(
      [v(1, 0), v(1, 1), v(1, 2)],
      v(6, 0, 0),
    );
    expect(txt(r!.x)).toEqual(['5', '−3']);
    expect(toText(r!.binhPhuongSaiSo)).toBe('6');
  });
  it('cột phụ thuộc tuyến tính thì AᵀA suy biến (null)', () => {
    expect(binhPhuongToiThieuPS([v(1, 2), v(2, 4), v(3, 6)], v(1, 2, 3))).toBeNull();
  });
});
