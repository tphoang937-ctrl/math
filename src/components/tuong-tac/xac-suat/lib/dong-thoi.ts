/** Vectơ ngẫu nhiên liên tục (X, Y) có mật độ đồng thời trên hình vuông [0; 1]². */

export type F2 = (x: number, y: number) => number;

export interface MatDoHaiChieu {
  ten: string;
  /** công thức LaTeX của f(x, y) */
  tex: string;
  f: F2;
  fx: (x: number) => number;
  fy: (y: number) => number;
  fxTex: string;
  fyTex: string;
  /** f(x, y) = f_X(x) f_Y(y) với mọi (x, y) */
  docLap: boolean;
  /** cận trên của giá theo y tại x (mặc định 1): giá là {0 ≤ x ≤ 1, 0 ≤ y ≤ tren(x)} */
  tren?: (x: number) => number;
}

const vuong = (x: number, y: number) => x >= 0 && x <= 1 && y >= 0 && y <= 1;

export const MAT_DO_2: Record<'tong' | 'tam-giac' | 'tich', MatDoHaiChieu> = {
  tong: {
    ten: 'f(x, y) = x + y trên hình vuông',
    tex: 'f(x,y) = x + y,\\ 0 \\le x, y \\le 1',
    f: (x, y) => (vuong(x, y) ? x + y : 0),
    fx: (x) => (x >= 0 && x <= 1 ? x + 0.5 : 0),
    fy: (y) => (y >= 0 && y <= 1 ? y + 0.5 : 0),
    fxTex: 'f_X(x) = x + \\tfrac12',
    fyTex: 'f_Y(y) = y + \\tfrac12',
    docLap: false,
  },
  'tam-giac': {
    ten: 'f(x, y) = 2 trên tam giác 0 ≤ y ≤ x ≤ 1',
    tex: 'f(x,y) = 2,\\ 0 \\le y \\le x \\le 1',
    f: (x, y) => (vuong(x, y) && y <= x ? 2 : 0),
    fx: (x) => (x >= 0 && x <= 1 ? 2 * x : 0),
    fy: (y) => (y >= 0 && y <= 1 ? 2 * (1 - y) : 0),
    fxTex: 'f_X(x) = 2x',
    fyTex: 'f_Y(y) = 2(1 - y)',
    docLap: false,
    tren: (x) => x,
  },
  tich: {
    ten: 'f(x, y) = 4xy trên hình vuông',
    tex: 'f(x,y) = 4xy,\\ 0 \\le x, y \\le 1',
    f: (x, y) => (vuong(x, y) ? 4 * x * y : 0),
    fx: (x) => (x >= 0 && x <= 1 ? 2 * x : 0),
    fy: (y) => (y >= 0 && y <= 1 ? 2 * y : 0),
    fxTex: 'f_X(x) = 2x',
    fyTex: 'f_Y(y) = 2y',
    docLap: true,
  },
};

/** Biến cố của (X, Y): góc {X ≤ a, Y ≤ b} hoặc nửa mặt phẳng {X + Y ≤ t}. */
export type SuKien2 = { loai: 'goc'; a: number; b: number } | { loai: 'tong'; t: number };

export function thuoc(e: SuKien2, x: number, y: number): boolean {
  return e.loai === 'goc' ? x <= e.a && y <= e.b : x + y <= e.t + 1e-12;
}

/** Miền lấy tích phân theo cột: x ∈ [0; xr], y ∈ [0; h(x)]. */
function cot(e?: SuKien2): { xr: number; h: (x: number) => number } {
  if (!e) return { xr: 1, h: () => 1 };
  if (e.loai === 'goc') return { xr: Math.min(1, Math.max(0, e.a)), h: () => e.b };
  return { xr: Math.min(1, Math.max(0, e.t)), h: (x) => e.t - x };
}

/**
 * ∬ g·f trên giao của giá mật độ với biến cố e (cả [0; 1]² nếu không có e). Lấy tích phân lặp theo cột:
 * cận trên theo y là hàm liên tục của x nên quy tắc trung điểm (n điểm mỗi chiều) không vấp bước nhảy của hàm chỉ thị.
 */
function tichPhan(d: MatDoHaiChieu, g: F2, e: SuKien2 | undefined, n: number): number {
  const { xr, h } = cot(e);
  const tren = d.tren ?? (() => 1);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * xr) / n;
    const yr = Math.min(1, tren(x), h(x));
    if (yr <= 0) continue;
    let c = 0;
    for (let j = 0; j < n; j++) {
      const y = ((j + 0.5) * yr) / n;
      c += g(x, y) * d.f(x, Math.min(y, tren(x)));
    }
    s += (c * yr) / n;
  }
  return (s * xr) / n;
}

/** E g(X, Y) = ∬ g(x, y) f(x, y) dx dy. */
export function momentHaiChieu(d: MatDoHaiChieu, g: F2, n = 300): number {
  return tichPhan(d, g, undefined, n);
}

/** P((X, Y) ∈ e) = ∬_e f(x, y) dx dy. */
export function xacSuatMien(d: MatDoHaiChieu, e: SuKien2, n = 300): number {
  return tichPhan(d, () => 1, e, n);
}

/** cov(X, Y) = E(XY) − E(X)E(Y). */
export function hiepPhuongSaiLienTuc(d: MatDoHaiChieu, n = 300): number {
  const ex = momentHaiChieu(d, (x) => x, n);
  const ey = momentHaiChieu(d, (_, y) => y, n);
  return momentHaiChieu(d, (x, y) => x * y, n) - ex * ey;
}
