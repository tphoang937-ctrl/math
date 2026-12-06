/**
 * Dãy hàm dốc fₙ(t) = min(1, max(0, n(t − 1/2) + 1/2)) trên [0, 1]: liên tục, dốc dần quanh t = 1/2.
 * Dãy Cauchy theo chuẩn tích phân nhưng giới hạn là hàm bậc thang (không liên tục).
 */
export const hamDoc = (n: number) => (t: number) =>
  Math.min(1, Math.max(0, n * (t - 0.5) + 0.5));

/** ‖fₙ − fₘ‖₁ = |1/n − 1/m| / 4 (hai tam giác ở hai bên t = 1/2). */
export const kc1 = (n: number, m: number) => Math.abs(1 / n - 1 / m) / 4;

/** ‖fₙ − fₘ‖∞ = (1 − min/max)/2, đạt tại mép đoạn dốc của hàm dốc hơn. */
export const kcSup = (n: number, m: number) =>
  (1 - Math.min(n, m) / Math.max(n, m)) / 2;

/** ‖fₙ − H‖₁ với H là hàm bậc thang (0 trên [0, 1/2), 1 trên [1/2, 1]). */
export const kc1Buoc = (n: number) => 1 / (4 * n);
