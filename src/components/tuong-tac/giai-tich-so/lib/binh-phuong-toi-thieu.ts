/**
 * Bình phương tối thiểu với cơ sở hàm tuỳ ý và công thức thực nghiệm (chương 4 Giải tích số).
 * Test: tests/unit/giai-tich-so/binh-phuong-toi-thieu.test.ts
 */
type Ham = (x: number) => number;

/** Hệ chuẩn AᵀA c = Aᵀy với Aᵢⱼ = φⱼ(xᵢ): trả về ma trận G = AᵀA và vế phải Aᵀy. */
export function heChuan(xs: number[], ys: number[], coSo: Ham[]): { A: number[][]; b: number[] } {
  const m = coSo.length;
  const A = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  const b = new Array<number>(m).fill(0);
  xs.forEach((x, i) => {
    const phi = coSo.map((f) => f(x));
    for (let j = 0; j < m; j++) {
      b[j] = b[j]! + phi[j]! * ys[i]!;
      for (let k = 0; k < m; k++) A[j]![k] = A[j]![k]! + phi[j]! * phi[k]!;
    }
  });
  return { A, b };
}

/** Giải hệ vuông bằng khử Gauss chọn trụ cột. */
export function giaiHe(A0: number[][], b0: number[]): number[] {
  const n = b0.length;
  const A = A0.map((h) => h.slice());
  const b = b0.slice();
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i]![k]!) > Math.abs(A[p]![k]!)) p = i;
    [A[k], A[p]] = [A[p]!, A[k]!];
    [b[k], b[p]] = [b[p]!, b[k]!];
    for (let i = k + 1; i < n; i++) {
      const m = A[i]![k]! / A[k]![k]!;
      for (let j = k; j < n; j++) A[i]![j] = A[i]![j]! - m * A[k]![j]!;
      b[i] = b[i]! - m * b[k]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]!;
    for (let j = i + 1; j < n; j++) s -= A[i]![j]! * x[j]!;
    x[i] = s / A[i]![i]!;
  }
  return x;
}

/** Hệ số c của y ≈ Σ cⱼφⱼ(x) làm nhỏ nhất Σ (yᵢ − Σ cⱼφⱼ(xᵢ))². */
export function bptt(xs: number[], ys: number[], coSo: Ham[]): number[] {
  const { A, b } = heChuan(xs, ys, coSo);
  return giaiHe(A, b);
}

/** Tổng bình phương sai lệch Σ (yᵢ − f(xᵢ))². */
export function tongBinhPhuong(xs: number[], ys: number[], f: Ham): number {
  return xs.reduce((s, x, i) => s + (ys[i]! - f(x)) ** 2, 0);
}

/** y = a·e^(bx): khớp đường thẳng cho ln y (yêu cầu y > 0). */
export function khopMu(xs: number[], ys: number[]): { a: number; b: number } {
  const [A, b] = bptt(xs, ys.map(Math.log), [() => 1, (x) => x]);
  return { a: Math.exp(A!), b: b! };
}

/** y = a·x^b: khớp đường thẳng cho ln y theo ln x (yêu cầu x, y > 0). */
export function khopLuyThua(xs: number[], ys: number[]): { a: number; b: number } {
  const [A, b] = bptt(xs.map(Math.log), ys.map(Math.log), [() => 1, (x) => x]);
  return { a: Math.exp(A!), b: b! };
}
