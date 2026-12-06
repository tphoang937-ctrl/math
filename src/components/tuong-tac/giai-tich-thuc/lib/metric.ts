/** Logic cho minh hoạ chương Không gian metric (Giải tích hàm biến thực). */

export type Diem = [number, number];

/** Khoảng cách d_p trên R²: p = 1 (taxi), 2 (Euclid), Infinity (max), hoặc p ≥ 1 bất kỳ. */
export function khoangCachP(x: Diem, y: Diem, p: number): number {
  const a = Math.abs(x[0] - y[0]);
  const b = Math.abs(x[1] - y[1]);
  if (p === Infinity) return Math.max(a, b);
  if (p === 1) return a + b;
  if (p === 2) return Math.hypot(a, b);
  const m = Math.max(a, b);
  if (m === 0) return 0;
  return m * ((a / m) ** p + (b / m) ** p) ** (1 / p);
}

/** n điểm trên biên hình cầu {y : d_p(y, tâm) = r}, lấy theo góc chia đều (n chia hết cho 8 thì có đủ đỉnh, góc). */
export function bienHinhCau(tam: Diem, r: number, p: number, n = 128): Diem[] {
  const pts: Diem[] = [];
  for (let k = 0; k < n; k++) {
    const t = (2 * Math.PI * k) / n;
    const u: Diem = [Math.cos(t), Math.sin(t)];
    const s = khoangCachP(u, [0, 0], p);
    pts.push([tam[0] + (r * u[0]) / s, tam[1] + (r * u[1]) / s]);
  }
  return pts;
}

/** Ánh xạ afin T(x) = q·R(θ)·x + b; hệ số Lipschitz theo d₂ đúng bằng q (phép quay giữ độ dài). */
export function heSoCo(q: number, _theta: number): number {
  return Math.abs(q);
}

function T(q: number, th: number, b: Diem, x: Diem): Diem {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return [q * (c * x[0] - s * x[1]) + b[0], q * (s * x[0] + c * x[1]) + b[1]];
}

/** Dãy lặp x₀, x₁ = T(x₀), …, xₙ (n + 1 điểm). */
export function lapAnhXaAfin(q: number, th: number, b: Diem, x0: Diem, n: number): Diem[] {
  const xs: Diem[] = [x0];
  for (let i = 0; i < n; i++) xs.push(T(q, th, b, xs[i]!));
  return xs;
}

/** Nghiệm của (I − qR(θ))x = b; tồn tại duy nhất khi q < 1. */
export function diemBatDongAfin(q: number, th: number, b: Diem): Diem {
  const a11 = 1 - q * Math.cos(th);
  const a12 = q * Math.sin(th);
  const a21 = -q * Math.sin(th);
  const det = a11 * a11 - a12 * a21;
  return [(a11 * b[0] - a12 * b[1]) / det, (a11 * b[1] - a21 * b[0]) / det];
}

/** Đánh giá tiên nghiệm của nguyên lý ánh xạ co: d(xₙ, x*) ≤ qⁿ/(1 − q) · d(x₀, x₁). */
export function chanTienNghiem(q: number, n: number, d01: number): number {
  return (q ** n / (1 - q)) * d01;
}
