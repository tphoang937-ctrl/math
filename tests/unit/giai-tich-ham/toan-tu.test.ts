/** Logic chuẩn toán tử của ma trận 2×2 (viết trước mã). */
import { describe, expect, it } from "vitest";
import {
  chuanMaTran,
  soDieuKien,
  nhan,
  giaTriKyDi,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/toan-tu";
import {
  chuanP,
  duongDonViP,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/chuan";

const A: [[number, number], [number, number]] = [
  [1, 2],
  [3, 4],
];

describe("chuanMaTran", () => {
  it("chuẩn 1 = max tổng cột, chuẩn ∞ = max tổng hàng", () => {
    expect(chuanMaTran(A, 1)).toBeCloseTo(6);
    expect(chuanMaTran(A, Infinity)).toBeCloseTo(7);
    expect(
      chuanMaTran(
        [
          [1, -5],
          [-2, 0],
        ],
        1,
      ),
    ).toBeCloseTo(5);
  });
  it("chuẩn 2 = giá trị kỳ dị lớn nhất", () => {
    expect(chuanMaTran(A, 2)).toBeCloseTo(Math.sqrt(15 + Math.sqrt(221)), 6);
    expect(
      giaTriKyDi([
        [3, 0],
        [0, -2],
      ]),
    ).toEqual([3, 2]);
  });
  it("khớp với max ‖Ax‖/‖x‖ lấy số trên đường đơn vị", () => {
    for (const p of [1, 2, Infinity]) {
      let mx = 0;
      for (const x of duongDonViP(p, 4000))
        mx = Math.max(mx, chuanP(nhan(A, x), p));
      expect(chuanMaTran(A, p)).toBeCloseTo(mx, 3);
    }
  });
});

describe("soDieuKien", () => {
  it("ma trận đường chéo diag(1; 0,01) có κ₂ = 100", () => {
    expect(
      soDieuKien(
        [
          [1, 0],
          [0, 0.01],
        ],
        2,
      ),
    ).toBeCloseTo(100);
  });
  it("ma trận suy biến có κ = ∞", () => {
    expect(
      soDieuKien(
        [
          [1, 2],
          [2, 4],
        ],
        2,
      ),
    ).toBe(Infinity);
  });
  it("κ₁ của A = ‖A‖₁‖A⁻¹‖₁ = 6 · 3,5 = 21", () => {
    // A⁻¹ = [[-2, 1], [1.5, -0.5]]: tổng cột 3,5 và 1,5
    expect(soDieuKien(A, 1)).toBeCloseTo(21);
  });
});
