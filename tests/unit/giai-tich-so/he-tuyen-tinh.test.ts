/** Test cho thư viện giải hệ tuyến tính của chương 3 (viết trước mã), đối chiếu nghiệm đúng. */
import { describe, expect, it } from 'vitest';
import {
  khuGauss,
  theNguoc,
  theXuoi,
  phanTichLU,
  phanTichPLU,
  giaiLU,
  cholesky,
  thomas,
  nhanMV,
  nhanMM,
  nghichDao,
  dinhThuc,
  chuanVecto,
  chuanMaTran,
  soDieuKien,
  hilbert,
  triRiengDoiXung,
  banKinhPho,
  dangLap,
  cheoTroiHang,
  lapDonHe,
  jacobi,
  gaussSeidel,
  saiSoHauNghiemHe,
  saiSoTienNghiemHe,
  soBuocLapHe,
  maTranLapSeidel,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/he-tuyen-tinh';

const gan = (a: number[], b: number[], d = 10) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, d));
const ganMT = (a: number[][], b: number[][], d = 10) => a.forEach((h, i) => gan(h, b[i]!, d));

describe('khử Gauss', () => {
  const A = [
    [2, 1, -1],
    [-3, -1, 2],
    [-2, 1, 2],
  ];
  const b = [8, -11, -3];
  it('không chọn trụ: nghiệm (2; 3; −1), ghi lại hệ số nhân từng bước', () => {
    const r = khuGauss(A, b, { tru: 'khong' });
    gan(r.x!, [2, 3, -1]);
    expect(r.buoc).toHaveLength(2);
    expect(r.buoc[0]!.hangTru).toBe(0);
    gan(r.buoc[0]!.heSo, [-1.5, -1]);
    // ma trận bổ sung sau bước 1: hàng 2 = (0; 0,5; 0,5 | 1)
    gan(r.buoc[0]!.maTran[1]!, [0, 0.5, 0.5, 1]);
  });
  it('chọn trụ theo cột: hàng có |aᵢₖ| lớn nhất lên làm trụ, nghiệm không đổi', () => {
    const r = khuGauss(A, b, { tru: 'cot' });
    expect(r.buoc[0]!.hangTru).toBe(1);
    expect(r.buoc[0]!.tru).toBe(-3);
    gan(r.x!, [2, 3, -1]);
  });
  it('trụ toàn phần (phần tử trụ tối đại): chọn |aᵢⱼ| lớn nhất của cả khối còn lại, nhớ thứ tự ẩn', () => {
    const r = khuGauss(A, b, { tru: 'toan-phan' });
    expect(Math.abs(r.buoc[0]!.tru)).toBe(3);
    gan(r.x!, [2, 3, -1]);
    const B = [
      [2, 6, 2, 8],
      [1, 4, 2, 2],
      [1, 1, 2, 4],
      [1, 1, 1, 1],
    ];
    const r2 = khuGauss(B, [16, 5, 9, 2], { tru: 'toan-phan' });
    expect(r2.buoc[0]!.tru).toBe(8);
    expect(r2.buoc[0]!.cotTru).toBe(3);
    gan(r2.x!, [-1, 0, 1, 2]);
  });
  it('chọn trụ có tỷ lệ: so |aᵢₖ|/sᵢ với sᵢ = max |aᵢⱼ|', () => {
    const B = [
      [3, 9, 6],
      [9, 3, 6],
      [3, 5, 30],
    ];
    const r = khuGauss(B, [6, 6, 6], { tru: 'ty-le' });
    expect(r.buoc[0]!.hangTru).toBe(1);
    gan(r.x!, [6 / 13, 6 / 13, 1 / 13]);
  });
  it('trụ bằng 0 mà không chọn trụ thì báo dừng (x = null); chọn trụ thì giải được', () => {
    const C = [
      [0, 1],
      [1, 1],
    ];
    expect(khuGauss(C, [1, 2], { tru: 'khong' }).x).toBeNull();
    gan(khuGauss(C, [1, 2], { tru: 'cot' }).x!, [1, 1]);
  });
  it('ma trận suy biến: x = null', () => {
    expect(
      khuGauss(
        [
          [1, 2],
          [2, 4],
        ],
        [1, 2],
        { tru: 'cot' },
      ).x,
    ).toBeNull();
  });
  it('ma trận khả nghịch nhưng điều kiện rất xấu (Hilbert 12) vẫn được giải, không bị coi là suy biến', () => {
    const H = hilbert(12);
    const r = khuGauss(H, nhanMV(H, new Array(12).fill(1)), { tru: 'cot' });
    expect(r.x).not.toBeNull();
  });
  it('tính với t chữ số có nghĩa: trụ ε nhỏ làm hỏng nghiệm, chọn trụ cứu lại', () => {
    const E = [
      [1e-4, 1],
      [1, 1],
    ];
    const kc = khuGauss(E, [1, 2], { tru: 'khong', t: 3 }).x!;
    const c = khuGauss(E, [1, 2], { tru: 'cot', t: 3 }).x!;
    // nghiệm đúng ≈ (1,0001; 0,9999)
    expect(kc[0]).toBe(0);
    expect(kc[1]).toBe(1);
    gan(c, [1, 1], 12);
  });
  it('đề thực chiến 3×3 với trụ tối đại: nghiệm ≈ (1,64307; −2,78729; 12,66932)', () => {
    const r = khuGauss(
      [
        [2.75, 1.78, 1.11],
        [3.28, 0.71, 1.15],
        [1.15, 2.7, 3.58],
      ],
      [13.62, 17.98, 39.72],
      { tru: 'toan-phan' },
    );
    gan(r.x!, [1.6430673615829476, -2.7872911914805627, 12.669318086920985], 9);
  });
});

describe('thế xuôi, thế ngược', () => {
  it('giải hệ tam giác', () => {
    gan(
      theNguoc(
        [
          [2, 1, 1],
          [0, 3, 1],
          [0, 0, 4],
        ],
        [7, 7, 8],
      ),
      [5 / 3, 5 / 3, 2],
    );
    gan(
      theXuoi(
        [
          [1, 0],
          [2, 1],
        ],
        [3, 8],
      ),
      [3, 2],
    );
  });
});

describe('phân tích LU, Cholesky, Thomas', () => {
  const A = [
    [8, 4, -1],
    [-2, 5, 1],
    [2, -1, 6],
  ];
  it('Doolittle: L đơn vị dưới, U trên, LU = A; từng ô có bước điền', () => {
    const r = phanTichLU(A)!;
    ganMT(nhanMM(r.L, r.U), A);
    ganMT(r.L, [
      [1, 0, 0],
      [-0.25, 1, 0],
      [0.25, -1 / 3, 1],
    ]);
    ganMT(r.U, [
      [8, 4, -1],
      [0, 6, 0.75],
      [0, 0, 6.5],
    ]);
    expect(r.buoc.length).toBe(9);
    expect(r.buoc[0]).toMatchObject({ loai: 'u', i: 0, j: 0 });
    gan(giaiLU(r.L, r.U, [11, 4, 7]), [1, 1, 1]);
  });
  it('định thức con chính bằng 0 thì Doolittle không làm được (null), PA = LU thì được', () => {
    const B = [
      [0, 1],
      [1, 1],
    ];
    expect(phanTichLU(B)).toBeNull();
    const r = phanTichPLU(B)!;
    expect(r.P).toEqual([1, 0]);
    ganMT(nhanMM(r.L, r.U), [
      [1, 1],
      [0, 1],
    ]);
  });
  it('Cholesky của đề thực chiến: L = [[3,0,0],[1,4,0],[2,1,5]]', () => {
    const S = [
      [9, 3, 6],
      [3, 17, 6],
      [6, 6, 30],
    ];
    const L = cholesky(S)!;
    ganMT(L, [
      [3, 0, 0],
      [1, 4, 0],
      [2, 1, 5],
    ]);
    expect(
      cholesky([
        [1, 2],
        [2, 1],
      ]),
    ).toBeNull();
  });
  it('thuật toán Thomas cho hệ ba đường chéo', () => {
    // −x_{i−1} + 2x_i − x_{i+1} = d_i, nghiệm (1, 2, 3, 4)
    const x = thomas([0, -1, -1, -1], [2, 2, 2, 2], [-1, -1, -1, 0], [0, 0, 0, 5]);
    gan(x, [1, 2, 3, 4]);
  });
});

describe('ma trận, chuẩn, số điều kiện', () => {
  it('nghịch đảo và định thức', () => {
    const A = [
      [8, 4, -1],
      [-2, 5, 1],
      [2, -1, 6],
    ];
    expect(dinhThuc(A)).toBeCloseTo(312, 9);
    ganMT(nhanMM(A, nghichDao(A)!), [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    expect(
      nghichDao([
        [1, 2],
        [2, 4],
      ]),
    ).toBeNull();
    gan(nhanMV(A, [1, 1, 1]), [11, 4, 7]);
  });
  it('chuẩn vectơ 1, 2, ∞', () => {
    expect(chuanVecto([3, -4], 1)).toBe(7);
    expect(chuanVecto([3, -4], 2)).toBe(5);
    expect(chuanVecto([3, -4], 'vc')).toBe(4);
  });
  it('chuẩn ma trận: ‖·‖₁ = max tổng cột, ‖·‖∞ = max tổng hàng, ‖·‖₂ = √λmax(AᵀA)', () => {
    const A = [
      [1, -2],
      [3, 4],
    ];
    expect(chuanMaTran(A, 1)).toBe(6);
    expect(chuanMaTran(A, 'vc')).toBe(7);
    // AᵀA = [[10, 10], [10, 20]], λmax = 15 + 5√5
    expect(chuanMaTran(A, 2)).toBeCloseTo(Math.sqrt(15 + 5 * Math.sqrt(5)), 10);
  });
  it('trị riêng ma trận đối xứng (Jacobi quay)', () => {
    const l = triRiengDoiXung([
      [2, 1, 0],
      [1, 2, 1],
      [0, 1, 2],
    ]).sort((a, b) => a - b);
    gan(l, [2 - Math.SQRT2, 2, 2 + Math.SQRT2]);
  });
  it('số điều kiện: ma trận gần suy biến có κ lớn; Hilbert 4 có κ₂ ≈ 15514', () => {
    const A = [
      [1, 1],
      [1, 1.0001],
    ];
    expect(soDieuKien(A, 'vc')).toBeCloseTo(2.0001 * 20001, 3);
    expect(soDieuKien(hilbert(4), 2) / 15513.738738929).toBeCloseTo(1, 6);
    expect(soDieuKien(hilbert(3), 'vc')).toBeCloseTo(748, 6);
    expect(soDieuKien(hilbert(12), 2)).toBeGreaterThan(1e15);
    expect(soDieuKien(hilbert(12), 2)).toBeLessThan(Infinity);
    expect(
      soDieuKien(
        [
          [1, 2],
          [2, 4],
        ],
        1,
      ),
    ).toBe(Infinity);
  });
  it('bán kính phổ, kể cả trị riêng phức', () => {
    expect(
      banKinhPho([
        [0, -1],
        [1, 0],
      ]),
    ).toBeCloseTo(1, 6);
    expect(
      banKinhPho([
        [0.5, 1],
        [0, 0.25],
      ]),
    ).toBeCloseTo(0.5, 5);
    expect(
      banKinhPho([
        [0, 0],
        [0, 0],
      ]),
    ).toBe(0);
  });
});

describe('phương pháp lặp cho hệ', () => {
  const A = [
    [-8, 1, 1],
    [1, -5, 1],
    [1, 1, -4],
  ];
  const b = [1, 16, 7];
  it('đưa về x = Bx + g bằng cách chia cho phần tử chéo', () => {
    const { B, g } = dangLap(A, b);
    ganMT(B, [
      [0, 0.125, 0.125],
      [0.2, 0, 0.2],
      [0.25, 0.25, 0],
    ]);
    gan(g, [-0.125, -3.2, -1.75]);
    expect(chuanMaTran(B, 'vc')).toBe(0.5);
    expect(cheoTroiHang(A)).toBe(true);
    expect(
      cheoTroiHang([
        [1, 2],
        [3, 4],
      ]),
    ).toBe(false);
  });
  it('Jacobi (lặp đơn) ba bước khớp bảng tính tay của câu thực chiến', () => {
    const xs = jacobi(A, b, [-0.125, -3.2, -1.75], 3);
    expect(xs).toHaveLength(4);
    gan(xs[1]!, [-0.74375, -3.575, -2.58125]);
    gan(xs[3]!, [-0.9618359375, -3.94484375, -2.9398828125]);
    gan(lapDonHe(dangLap(A, b).B, dangLap(A, b).g, [-0.125, -3.2, -1.75], 3)[3]!, xs[3]!, 12);
    expect(saiSoHauNghiemHe(0.5, xs[2]!, xs[3]!)).toBeCloseTo(0.110195, 5);
    // sai số hậu nghiệm thật sự chặn sai số
    expect(chuanVecto(xs[3]!.map((v, i) => v - [-1, -4, -3][i]!), 'vc')).toBeLessThanOrEqual(0.110196);
  });
  it('Gauss–Seidel dùng ngay giá trị mới, hội tụ nhanh hơn Jacobi', () => {
    const s = gaussSeidel(A, b, [0, 0, 0], 12);
    const j = jacobi(A, b, [0, 0, 0], 12);
    const e = (x: number[]) => chuanVecto([x[0]! + 1, x[1]! + 4, x[2]! + 3], 'vc');
    expect(e(s[12]!)).toBeLessThan(e(j[12]!));
    gan(s[12]!, [-1, -4, -3], 6);
    // bước đầu của Seidel từ 0
    gan(s[1]!, [-0.125, -3.225, -2.5875]);
  });
  it('ma trận không chéo trội có thể làm Jacobi phân kỳ', () => {
    const xs = jacobi(
      [
        [1, 2],
        [3, 1],
      ],
      [3, 4],
      [0, 0],
      20,
    );
    expect(chuanVecto(xs[20]!, 'vc')).toBeGreaterThan(1e4);
  });
  it('ma trận lặp Gauss–Seidel B = −(D + L)⁻¹U; với ma trận 2×2, ρ(B_GS) = ρ(B_J)²', () => {
    const A2 = [
      [4, -1],
      [1, 3],
    ];
    const BS = maTranLapSeidel(A2);
    ganMT(BS, [
      [0, 0.25],
      [0, -1 / 12],
    ]);
    expect(banKinhPho(BS)).toBeCloseTo(1 / 12, 8);
    expect(banKinhPho(dangLap(A2, [0, 0]).B)).toBeCloseTo(Math.sqrt(1 / 12), 6);
    // Seidel một bước = BS·x + gS khớp với gaussSeidel
    const x1 = gaussSeidel(A2, [2, 7], [1, 1], 1)[1]!;
    const gS = gaussSeidel(A2, [2, 7], [0, 0], 1)[1]!;
    gan(x1, nhanMV(BS, [1, 1]).map((v, i) => v + gS[i]!));
  });
  it('sai số tiên nghiệm và số bước cần thiết', () => {
    expect(saiSoTienNghiemHe(0.5, [0, 0], [1, 0.5], 3)).toBeCloseTo(0.25, 12);
    // q^k/(1−q)·d ≤ ε  ⇔  k ≥ ln(ε(1−q)/d)/ln q
    expect(soBuocLapHe(0.5, 1, 1e-3)).toBe(11);
  });
});
