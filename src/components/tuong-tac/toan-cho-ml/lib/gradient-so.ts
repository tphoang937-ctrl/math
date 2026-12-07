/** Gradient bằng sai phân (kiểm tra gradient) và các hàm mẫu có gradient giải tích. */
export type HamVecto = (x: number[]) => number;

export function saiPhanTien(f: HamVecto, x: number[], h: number): number[] {
  const f0 = f(x);
  return x.map((_, i) => {
    const y = x.slice();
    y[i] += h;
    return (f(y) - f0) / h;
  });
}

export function saiPhanTrungTam(f: HamVecto, x: number[], h: number): number[] {
  return x.map((_, i) => {
    const a = x.slice();
    const b = x.slice();
    a[i] += h;
    b[i] -= h;
    return (f(a) - f(b)) / (2 * h);
  });
}

const chuan = (v: number[]) => Math.sqrt(v.reduce((s, t) => s + t * t, 0));

/** ‖a − b‖ / max(‖a‖, ‖b‖); bằng 0 khi cả hai bằng 0 */
export function saiSoTuongDoi(a: number[], b: number[]): number {
  const m = Math.max(chuan(a), chuan(b));
  if (m === 0) return 0;
  return chuan(a.map((v, i) => v - b[i])) / m;
}

export interface HamMau {
  ten: string;
  tex: string;
  gradTex: string;
  f: HamVecto;
  grad: (x: number[]) => number[];
  /** bậc đa thức nếu f là đa thức bậc ≤ 2: bậc 1 thì cả hai sai phân, bậc 2 thì sai phân trung tâm không có sai số cắt cụt */
  bac?: 1 | 2;
  /** khung vẽ */
  x: [number, number];
  y: [number, number];
}

// A không đối xứng để thấy ∇(xᵀAx) = (A + Aᵀ)x
const A2 = [
  [2, 1],
  [0, 1],
];
const B = [
  [1, 2],
  [3, 1],
];
const b = [1, 2];

export const HAM_MAU: Record<string, HamMau> = {
  'tuyen-tinh': {
    ten: 'aᵀx với a = (1; 2)',
    tex: 'f(x) = a^Tx,\\ a = (1;\\ 2)',
    gradTex: '\\nabla f = a',
    f: (x) => x[0] + 2 * x[1],
    grad: () => [1, 2],
    bac: 1,
    x: [-3, 3],
    y: [-3, 3],
  },
  'bac-hai': {
    ten: 'xᵀAx với A không đối xứng',
    tex: 'f(x) = x^TAx,\\ A = \\begin{pmatrix} 2 & 1 \\\\ 0 & 1 \\end{pmatrix}',
    gradTex: '\\nabla f = (A + A^T)x',
    bac: 2,
    f: (x) => x[0] * (A2[0][0] * x[0] + A2[0][1] * x[1]) + x[1] * (A2[1][0] * x[0] + A2[1][1] * x[1]),
    grad: (x) => [(2 * A2[0][0]) * x[0] + (A2[0][1] + A2[1][0]) * x[1], (A2[0][1] + A2[1][0]) * x[0] + 2 * A2[1][1] * x[1]],
    x: [-3, 3],
    y: [-3, 3],
  },
  'binh-phuong': {
    ten: '‖Bx − b‖² (bình phương tối thiểu)',
    tex: 'f(x) = \\lVert Bx - b\\rVert^2,\\ B = \\begin{pmatrix} 1 & 2 \\\\ 3 & 1 \\end{pmatrix},\\ b = (1;\\ 2)',
    gradTex: '\\nabla f = 2B^T(Bx - b)',
    bac: 2,
    f: (x) => (B[0][0] * x[0] + B[0][1] * x[1] - b[0]) ** 2 + (B[1][0] * x[0] + B[1][1] * x[1] - b[1]) ** 2,
    grad: (x) => {
      const r = [B[0][0] * x[0] + B[0][1] * x[1] - b[0], B[1][0] * x[0] + B[1][1] * x[1] - b[1]];
      return [2 * (B[0][0] * r[0] + B[1][0] * r[1]), 2 * (B[0][1] * r[0] + B[1][1] * r[1])];
    },
    x: [-2, 2],
    y: [-2, 2],
  },
  'log-sum-exp': {
    ten: 'log(e^{x₁} + e^{x₂}) (log-sum-exp)',
    tex: 'f(x) = \\log\\left(e^{x_1} + e^{x_2}\\right)',
    gradTex: '\\nabla f = \\operatorname{softmax}(x)',
    f: (x) => {
      const m = Math.max(x[0], x[1]);
      return m + Math.log(Math.exp(x[0] - m) + Math.exp(x[1] - m));
    },
    grad: (x) => {
      const m = Math.max(x[0], x[1]);
      const e = [Math.exp(x[0] - m), Math.exp(x[1] - m)];
      const s = e[0] + e[1];
      return [e[0] / s, e[1] / s];
    },
    x: [-3, 3],
    y: [-3, 3],
  },
};
