/** Chuẩn toán tử của ma trận 2×2 sinh bởi chuẩn p (p = 1, 2, ∞) và số điều kiện. */
export type M2 = [[number, number], [number, number]];

export const nhan = (A: M2, x: number[]): [number, number] => [
  A[0][0] * x[0]! + A[0][1] * x[1]!,
  A[1][0] * x[0]! + A[1][1] * x[1]!,
];

export const dinhThuc = (A: M2) => A[0][0] * A[1][1] - A[0][1] * A[1][0];

/** Hai giá trị kỳ dị σ₁ ≥ σ₂ ≥ 0: σ² là nghiệm của σ⁴ − Sσ² + det² = 0, S = tổng bình phương các phần tử. */
export function giaTriKyDi(A: M2): [number, number] {
  const S = A[0][0] ** 2 + A[0][1] ** 2 + A[1][0] ** 2 + A[1][1] ** 2;
  const D = dinhThuc(A);
  const r = Math.sqrt(Math.max(0, S * S - 4 * D * D));
  return [Math.sqrt((S + r) / 2), Math.sqrt(Math.max(0, (S - r) / 2))];
}

/** ‖A‖_p = max_{x ≠ 0} ‖Ax‖_p / ‖x‖_p: p = 1 tổng cột lớn nhất, p = ∞ tổng hàng lớn nhất, p = 2 là σ₁. */
export function chuanMaTran(A: M2, p: number): number {
  if (p === 1)
    return Math.max(
      Math.abs(A[0][0]) + Math.abs(A[1][0]),
      Math.abs(A[0][1]) + Math.abs(A[1][1]),
    );
  if (p === Infinity)
    return Math.max(
      Math.abs(A[0][0]) + Math.abs(A[0][1]),
      Math.abs(A[1][0]) + Math.abs(A[1][1]),
    );
  if (p === 2) return giaTriKyDi(A)[0];
  throw new Error("chỉ hỗ trợ p = 1, 2, ∞");
}

/** κ_p(A) = ‖A‖_p ‖A⁻¹‖_p; ma trận suy biến cho ∞. */
export function soDieuKien(A: M2, p: number): number {
  const D = dinhThuc(A);
  if (Math.abs(D) < 1e-12) return Infinity;
  const inv: M2 = [
    [A[1][1] / D, -A[0][1] / D],
    [-A[1][0] / D, A[0][0] / D],
  ];
  return chuanMaTran(A, p) * chuanMaTran(inv, p);
}
