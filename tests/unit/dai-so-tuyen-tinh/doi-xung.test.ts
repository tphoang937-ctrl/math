import { describe, expect, it } from 'vitest';
import {
  phoDoiXung2,
  phanLoaiTheoTriRieng,
  giaTriDang,
  duongMuc2,
  dinhThucConChinh,
  sylvester,
  triRiengDoiXung,
  svd2,
  buocSvd2,
  svd,
  xapXiHangK,
  saiSoTuongDoi,
  pca2,
  phuongSaiTheoHuong,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/doi-xung';

type M = number[][];
const nhan = (a: M, b: M): M => a.map((h) => b[0]!.map((_, j) => h.reduce((s, x, k) => s + x * b[k]![j]!, 0)));
const T = (a: M): M => a[0]!.map((_, j) => a.map((h) => h[j]!));
const gan = (a: M, b: M, eps = 1e-8) => {
  expect(a.length).toBe(b.length);
  a.forEach((h, i) => h.forEach((x, j) => expect(x).toBeCloseTo(b[i]![j]!, -Math.log10(eps))));
};
const donVi = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const cheo = (d: number[]): M => d.map((x, i) => d.map((_, j) => (i === j ? x : 0)));

describe('phoDoiXung2: phân tích phổ ma trận đối xứng 2×2', () => {
  it('ma trận chéo: trị riêng xếp giảm dần, vectơ riêng là trục toạ độ', () => {
    const p = phoDoiXung2(1, 0, 4);
    expect(p.lambda).toEqual([4, 1]);
    expect(Math.abs(p.q[0][1])).toBeCloseTo(1);
    expect(Math.abs(p.q[1][0])).toBeCloseTo(1);
  });
  it('[[2,1],[1,2]]: trị riêng 3, 1 với phương (1,1), (−1,1); góc 45°', () => {
    const p = phoDoiXung2(2, 1, 2);
    expect(p.lambda[0]).toBeCloseTo(3);
    expect(p.lambda[1]).toBeCloseTo(1);
    expect(p.q[0][0]).toBeCloseTo(Math.SQRT1_2);
    expect(p.q[0][1]).toBeCloseTo(Math.SQRT1_2);
    expect(p.goc).toBeCloseTo(Math.PI / 4);
  });
  it('Aq = λq, hai vectơ riêng trực chuẩn, q₂ là q₁ quay 90°', () => {
    for (const [a, b, c] of [
      [5, -2, 2],
      [1, 3, -1],
      [-2, 0.5, -3],
      [3, 0, 3],
    ] as const) {
      const p = phoDoiXung2(a, b, c);
      for (let i = 0; i < 2; i++) {
        const [x, y] = p.q[i]!;
        expect(a * x + b * y).toBeCloseTo(p.lambda[i]! * x);
        expect(b * x + c * y).toBeCloseTo(p.lambda[i]! * y);
        expect(Math.hypot(x, y)).toBeCloseTo(1);
      }
      expect(p.q[1][0]).toBeCloseTo(-p.q[0][1]);
      expect(p.q[1][1]).toBeCloseTo(p.q[0][0]);
      expect(p.lambda[0]).toBeGreaterThanOrEqual(p.lambda[1]);
    }
  });
});

describe('phân loại dạng toàn phương', () => {
  it('theo dấu trị riêng', () => {
    expect(phanLoaiTheoTriRieng([3, 1])).toBe('xac-dinh-duong');
    expect(phanLoaiTheoTriRieng([2, 0])).toBe('nua-xac-dinh-duong');
    expect(phanLoaiTheoTriRieng([-1, -4])).toBe('xac-dinh-am');
    expect(phanLoaiTheoTriRieng([0, -2])).toBe('nua-xac-dinh-am');
    expect(phanLoaiTheoTriRieng([2, -1])).toBe('khong-xac-dinh');
    expect(phanLoaiTheoTriRieng([1e-14, 3])).toBe('nua-xac-dinh-duong');
  });
  it('giá trị xᵀAx', () => {
    expect(giaTriDang([[2, 1], [1, 3]], [1, -1])).toBe(3);
    expect(giaTriDang([[2, -2, 4], [-2, 0, -2], [4, -2, 10]], [1, 1, 0])).toBe(-2);
  });
  it('định thức con chính và tiêu chuẩn Sylvester', () => {
    const A = [[2, -2, 4], [-2, 0, -2], [4, -2, 10]];
    const d = dinhThucConChinh(A);
    expect(d[0]).toBeCloseTo(2);
    expect(d[1]).toBeCloseTo(-4);
    expect(d[2]).toBeCloseTo(-16);
    expect(sylvester(A)).toBe('khong-xac-dinh');
    expect(sylvester([[2, -1, 0], [-1, 2, -1], [0, -1, 2]])).toBe('xac-dinh-duong');
    expect(sylvester([[-2, 1], [1, -3]])).toBe('xac-dinh-am');
    // Δ₁ = 0: Sylvester không kết luận được
    expect(sylvester([[0, 1], [1, 0]])).toBe('chua-ket-luan');
    expect(sylvester([[1, 1], [1, 1]])).toBe('chua-ket-luan');
  });
});

describe('duongMuc2: đường mức xᵀAx = 1', () => {
  const kiem = (a: number, b: number, c: number) => {
    const r = duongMuc2(a, b, c, 6);
    for (const nhanh of r.nhanh) for (const [x, y] of nhanh) expect(a * x * x + 2 * b * x * y + c * y * y).toBeCloseTo(1, 6);
    return r;
  };
  it('xác định dương: một elip khép kín, bán trục 1/√λ', () => {
    const r = kiem(2, 1, 2);
    expect(r.loai).toBe('elip');
    expect(r.nhanh).toHaveLength(1);
    expect(r.banTruc![0]).toBeCloseTo(1 / Math.sqrt(3));
    expect(r.banTruc![1]).toBeCloseTo(1);
  });
  it('không xác định: hai nhánh hypebol', () => {
    const r = kiem(1, 2, 1);
    expect(r.loai).toBe('hypebol');
    expect(r.nhanh).toHaveLength(2);
  });
  it('nửa xác định dương: cặp đường thẳng song song', () => {
    const r = kiem(1, 1, 1);
    expect(r.loai).toBe('cap-duong-thang');
    expect(r.nhanh).toHaveLength(2);
  });
  it('xác định âm hoặc nửa xác định âm: rỗng', () => {
    expect(kiem(-1, 0, -2).loai).toBe('rong');
    expect(kiem(-1, 0, 0).loai).toBe('rong');
  });
});

describe('triRiengDoiXung (Jacobi): A = QΛQᵀ', () => {
  it('ma trận câu Thực chiến: trị riêng 12, 3, 3', () => {
    const A = [[4, -2, 2], [-2, 7, -4], [2, -4, 7]];
    const { lambda, Q } = triRiengDoiXung(A);
    expect(lambda[0]).toBeCloseTo(12);
    expect(lambda[1]).toBeCloseTo(3);
    expect(lambda[2]).toBeCloseTo(3);
    gan(nhan(T(Q), Q), donVi(3));
    gan(nhan(nhan(Q, cheo(lambda)), T(Q)), A);
  });
  it('ma trận 4×4 bất kỳ đối xứng', () => {
    const A = [[4, 1, -2, 2], [1, 2, 0, 1], [-2, 0, 3, -2], [2, 1, -2, -1]];
    const { lambda, Q } = triRiengDoiXung(A);
    expect(lambda.reduce((s, x) => s + x, 0)).toBeCloseTo(8);
    for (let i = 1; i < 4; i++) expect(lambda[i - 1]).toBeGreaterThanOrEqual(lambda[i]!);
    gan(nhan(T(Q), Q), donVi(4));
    gan(nhan(nhan(Q, cheo(lambda)), T(Q)), A);
  });
});

describe('svd2: M = UΣVᵀ trong mặt phẳng', () => {
  const kiem = (Mx: M) => {
    const s = svd2(Mx);
    gan(nhan(nhan(s.U, cheo(s.sigma)), T(s.V)), Mx);
    gan(nhan(T(s.U), s.U), donVi(2));
    gan(nhan(T(s.V), s.V), donVi(2));
    expect(s.sigma[0]).toBeGreaterThanOrEqual(s.sigma[1]);
    expect(s.sigma[1]).toBeGreaterThanOrEqual(0);
    // V luôn là phép quay (det = 1)
    expect(s.V[0]![0]! * s.V[1]![1]! - s.V[0]![1]! * s.V[1]![0]!).toBeCloseTo(1);
    return s;
  };
  it('[[3,0],[4,5]]: σ = 3√5, √5', () => {
    const s = kiem([[3, 0], [4, 5]]);
    expect(s.sigma[0]).toBeCloseTo(3 * Math.sqrt(5));
    expect(s.sigma[1]).toBeCloseTo(Math.sqrt(5));
    expect(s.lat).toBe(false);
  });
  it('định thức âm: U chứa một phép lật', () => {
    const s = kiem([[1, 2], [2, 1]]);
    expect(s.lat).toBe(true);
    expect(s.sigma[0]).toBeCloseTo(3);
    expect(s.sigma[1]).toBeCloseTo(1);
  });
  it('ma trận suy biến và ma trận 0', () => {
    const s = kiem([[1, 2], [2, 4]]);
    expect(s.sigma[1]).toBeCloseTo(0);
    expect(s.sigma[0]).toBeCloseTo(5);
    kiem([[0, 0], [0, 0]]);
    kiem([[2, 0], [0, 2]]);
  });
  it('buocSvd2: t = 0 là I, t = 1 là Vᵀ, t = 2 là ΣVᵀ, t = 3 là M', () => {
    for (const Mx of [[[3, 0], [4, 5]], [[1, 2], [2, 1]], [[0, -1], [2, 0.5]]]) {
      const s = svd2(Mx);
      gan(buocSvd2(s, 0), donVi(2));
      gan(buocSvd2(s, 1), T(s.V));
      gan(buocSvd2(s, 2), nhan(cheo(s.sigma), T(s.V)));
      gan(buocSvd2(s, 3), Mx);
    }
  });
});

describe('svd tổng quát và xấp xỉ hạng thấp', () => {
  const A = [
    [3, 2, 2],
    [2, 3, -2],
  ];
  it('ví dụ kinh điển 2×3: σ = 5, 3', () => {
    const s = svd(A);
    expect(s.sigma[0]).toBeCloseTo(5);
    expect(s.sigma[1]).toBeCloseTo(3);
    gan(nhan(T(s.U), s.U), donVi(2));
    gan(xapXiHangK(s, 2), A);
  });
  it('ma trận cao 4×3 hạng 2: σ₃ = 0, tái tạo đúng', () => {
    const B = [
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 2],
      [2, 1, 3],
    ];
    const s = svd(B);
    expect(s.sigma).toHaveLength(3);
    expect(s.sigma[2]).toBeCloseTo(0);
    gan(xapXiHangK(s, 2), B);
    gan(nhan(T(s.V), s.V), donVi(3));
  });
  it('xấp xỉ hạng 1 là σ₁u₁v₁ᵀ; sai số tương đối theo chuẩn Frobenius', () => {
    const s = svd(A);
    const A1 = xapXiHangK(s, 1);
    // A₁ = 5 · (1/√2)(1,1)ᵀ · (1/√2)(1,1,0)
    gan(A1, [
      [2.5, 2.5, 0],
      [2.5, 2.5, 0],
    ]);
    expect(saiSoTuongDoi(s.sigma, 1)).toBeCloseTo(3 / Math.sqrt(34));
    expect(saiSoTuongDoi(s.sigma, 0)).toBeCloseTo(1);
    expect(saiSoTuongDoi(s.sigma, 2)).toBeCloseTo(0);
  });
});

describe('pca2: thành phần chính của đám điểm', () => {
  const diem: [number, number][] = [
    [1, 2],
    [2, 3],
    [3, 3],
    [4, 5],
    [5, 7],
  ];
  it('tâm, ma trận hiệp phương sai (chia n − 1), hướng chính', () => {
    const p = pca2(diem);
    expect(p.tam).toEqual([3, 4]);
    expect(p.S[0][0]).toBeCloseTo(2.5);
    expect(p.S[0][1]).toBeCloseTo(3);
    expect(p.S[1][1]).toBeCloseTo(4);
    expect(p.lambda[0] + p.lambda[1]).toBeCloseTo(6.5);
    expect(p.tiLe).toBeCloseTo(p.lambda[0] / 6.5);
    // hướng chính là hướng có phương sai lớn nhất
    for (let k = 0; k < 36; k++) {
      const g = (k * Math.PI) / 36;
      expect(phuongSaiTheoHuong(diem, [Math.cos(g), Math.sin(g)])).toBeLessThanOrEqual(p.lambda[0] + 1e-9);
    }
    expect(phuongSaiTheoHuong(diem, p.huong[0])).toBeCloseTo(p.lambda[0]);
  });
});
