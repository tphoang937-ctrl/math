/** Test thuật toán phương pháp luỹ thừa tìm trị riêng (viết trước mã). */
import { describe, expect, it } from 'vitest';
import {
  chuan2,
  chuanVoCuc,
  luyThuaDichChuyen,
  nhanMaTranVecto,
  phuongPhapLuyThua,
  thuongRayleigh,
  tichVoHuong,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/tri-rieng';

describe('phép toán ma trận–vectơ và thương Rayleigh', () => {
  const A = [
    [4, 1],
    [2, 3],
  ];

  it('tính tích ma trận–vectơ, tích vô hướng, chuẩn và thương Rayleigh', () => {
    expect(nhanMaTranVecto(A, [1, 1])).toEqual([5, 5]);
    expect(tichVoHuong([3, -4], [1, 2])).toBe(-5);
    expect(chuan2([3, 4])).toBe(5);
    expect(chuanVoCuc([-5, 3])).toBe(5);
    // [1, 1] là vectơ riêng ứng với λ = 5
    expect(thuongRayleigh(A, [1, 1])).toBeCloseTo(5, 12);
  });
});

describe('phuongPhapLuyThua', () => {
  it('hội tụ tới trị riêng trội λ₁ = 5 và vectơ riêng [1, 1]/√2 cho A = [[4,1],[2,3]]', () => {
    const A = [
      [4, 1],
      [2, 3],
    ];
    const buoc = phuongPhapLuyThua(A, [1, 0], { soBuoc: 20, chuan: '2' });
    expect(buoc).toHaveLength(21);
    const cuoi = buoc.at(-1)!;
    expect(cuoi.lambda).toBeCloseTo(5, 6);
    expect(Math.abs(cuoi.x[0]! - Math.SQRT1_2)).toBeLessThan(1e-4);
    expect(Math.abs(cuoi.x[1]! - Math.SQRT1_2)).toBeLessThan(1e-4);
    // Tốc độ hội tụ: |λ₂/λ₁| = 2/5 = 0.4, nên sau mỗi bước sai số phương giảm ~ 0.4
    expect(buoc[5]!.lech).toBeLessThan(buoc[1]!.lech);
  });

  it('xử lý đúng trị riêng trội âm (λ₁ = −6, λ₂ = 2)', () => {
    // A = [[-4, -4], [2, 0]] -> det(A - λI) = λ^2 + 4λ + 8? Khoan: [-5, 1; 2, -4] -> tr=-9, det=18 -> λ = -6, -3
    const A = [
      [-5, 1],
      [2, -4],
    ];
    const buoc = phuongPhapLuyThua(A, [1, 0], { soBuoc: 25, chuan: '2' });
    expect(buoc.at(-1)!.lambda).toBeCloseTo(-6, 5);
  });

  it('chuẩn vô cùng chia cho thành phần lớn nhất theo trị tuyệt đối', () => {
    const A = [
      [2, 1],
      [1, 2],
    ];
    // Trị riêng 3 và 1, v1 = [1, 1]
    const buoc = phuongPhapLuyThua(A, [1, 0], { soBuoc: 12, chuan: 'inf' });
    expect(buoc[1]!.x[0]).toBeCloseTo(1, 12);
    expect(buoc[1]!.x[1]).toBeCloseTo(0.5, 12);
    expect(buoc.at(-1)!.lambda).toBeCloseTo(3, 5);
  });
});

describe('luyThuaDichChuyen', () => {
  it('tìm trị riêng gần μ nhất bằng luỹ thừa nghịch đảo dịch chuyển', () => {
    // A có trị riêng 1, 3, 7
    const A = [
      [4, 1, 1],
      [1, 3, 1],
      [1, 1, 4],
    ];
    // Đặc trưng: với [1,-1,0]? (4-λ)=... Khoan: A*[1,0,-1] = [3,0,-3] -> λ=3!
    // Tổng các hàng: [1,1,1] không phải? [4,1,1]: row1=6, row2=5, row3=6.
    // Dễ kiểm: A*[1, 0, -1] = [3, 0, -3] -> λ = 3 chính xác.
    const buoc = luyThuaDichChuyen(A, [1, 1, 0], 2.8, { soBuoc: 10 });
    expect(buoc.at(-1)!.lambda).toBeCloseTo(3, 6);
  });
});
