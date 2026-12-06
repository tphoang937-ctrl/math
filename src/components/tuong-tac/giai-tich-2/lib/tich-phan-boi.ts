/**
 * Logic cho các minh hoạ chương Tích phân bội (Giải tích 2):
 * tích phân Simpson và tích phân lặp, miền mẫu với cận theo hai thứ tự, tổng Riemann hai chiều,
 * khối lượng và trọng tâm bản phẳng, phép đổi biến (Jacobian, diện tích ảnh của một ô lưới),
 * tích phân Gauss, vật thể tròn xoay trong toạ độ trụ (lát ngang, ống trụ).
 */
import type { Diem2, Ham2 } from './mat-cong';

/** Tích phân Simpson của g trên [a; b] với n khoảng (n được làm chẵn). */
export function simpson(g: (t: number) => number, a: number, b: number, n = 200): number {
  if (b === a) return 0;
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let s = g(a) + g(b);
  for (let i = 1; i < m; i++) s += (i % 2 === 1 ? 4 : 2) * g(a + i * h);
  return (s * h) / 3;
}

/** Tích phân lặp ∫_a^b ( ∫_{duoi(x)}^{tren(x)} f(x, y) dy ) dx. */
export function tichPhanLap(
  f: Ham2,
  a: number,
  b: number,
  duoi: (x: number) => number,
  tren: (x: number) => number,
  nNgoai = 400,
  nTrong = 200,
): number {
  return simpson((x) => simpson((y) => f(x, y), duoi(x), tren(x), nTrong), a, b, nNgoai);
}

// ---------------------------------------------------------------- miền phẳng

export interface MienPhang {
  id: string;
  ten: string;
  /** mô tả miền (LaTeX) */
  tex: string;
  /** hình chữ nhật bao: x ∈ [x0; x1], y ∈ [y0; y1] */
  x: Diem2;
  y: Diem2;
  /** miền loại 1: x ∈ [x0; x1], duoi(x) ≤ y ≤ tren(x) */
  duoi: (x: number) => number;
  tren: (x: number) => number;
  duoiTex: string;
  trenTex: string;
  /** miền loại 2: y ∈ [y0; y1], trai(y) ≤ x ≤ phai(y) */
  trai: (y: number) => number;
  phai: (y: number) => number;
  traiTex: string;
  phaiTex: string;
  thuoc: (x: number, y: number) => boolean;
}

const EPS = 1e-12;
const sqrt0 = (t: number) => Math.sqrt(Math.max(0, t));

export const MIEN_MAU: MienPhang[] = [
  {
    id: 'chu-nhat',
    ten: 'hình chữ nhật [0; 2] × [0; 1]',
    tex: 'D = [0; 2] \\times [0; 1]',
    x: [0, 2],
    y: [0, 1],
    duoi: () => 0,
    tren: () => 1,
    duoiTex: '0',
    trenTex: '1',
    trai: () => 0,
    phai: () => 2,
    traiTex: '0',
    phaiTex: '2',
    thuoc: (x, y) => x >= -EPS && x <= 2 + EPS && y >= -EPS && y <= 1 + EPS,
  },
  {
    id: 'tam-giac',
    ten: 'tam giác 0 ≤ y ≤ x ≤ 1',
    tex: 'D = \\{0 \\le y \\le x \\le 1\\}',
    x: [0, 1],
    y: [0, 1],
    duoi: () => 0,
    tren: (x) => x,
    duoiTex: '0',
    trenTex: 'x',
    trai: (y) => y,
    phai: () => 1,
    traiTex: 'y',
    phaiTex: '1',
    thuoc: (x, y) => y >= -EPS && y <= x + EPS && x <= 1 + EPS,
  },
  {
    id: 'parabol',
    ten: 'giữa parabol y = x² và đường thẳng y = x',
    tex: 'D = \\{0 \\le x \\le 1,\\ x^2 \\le y \\le x\\}',
    x: [0, 1],
    y: [0, 1],
    duoi: (x) => x * x,
    tren: (x) => x,
    duoiTex: 'x^2',
    trenTex: 'x',
    trai: (y) => y,
    phai: (y) => sqrt0(y),
    traiTex: 'y',
    phaiTex: '\\sqrt y',
    thuoc: (x, y) => x >= -EPS && x <= 1 + EPS && y >= x * x - EPS && y <= x + EPS,
  },
  {
    id: 'hinh-tron',
    ten: 'hình tròn x² + y² ≤ 1',
    tex: 'D = \\{x^2 + y^2 \\le 1\\}',
    x: [-1, 1],
    y: [-1, 1],
    duoi: (x) => -sqrt0(1 - x * x),
    tren: (x) => sqrt0(1 - x * x),
    duoiTex: '-\\sqrt{1 - x^2}',
    trenTex: '\\sqrt{1 - x^2}',
    trai: (y) => -sqrt0(1 - y * y),
    phai: (y) => sqrt0(1 - y * y),
    traiTex: '-\\sqrt{1 - y^2}',
    phaiTex: '\\sqrt{1 - y^2}',
    thuoc: (x, y) => x * x + y * y <= 1 + EPS,
  },
];

export type ThuTu = 'dy-dx' | 'dx-dy';

/** ∬_D f theo thứ tự đã chọn: 'dy-dx' (lát dọc, y trong) hoặc 'dx-dy' (lát ngang, x trong). */
export function tichPhanKep(f: Ham2, m: MienPhang, thuTu: ThuTu): number {
  if (thuTu === 'dy-dx') return tichPhanLap(f, m.x[0], m.x[1], m.duoi, m.tren);
  return tichPhanLap((y, x) => f(x, y), m.y[0], m.y[1], m.trai, m.phai);
}

/** Tích phân trên một lát: dọc x = c (theo y) hoặc ngang y = c (theo x). */
export function tichPhanLat(f: Ham2, m: MienPhang, thuTu: ThuTu, c: number, n = 200): number {
  if (thuTu === 'dy-dx') return simpson((y) => f(c, y), m.duoi(c), m.tren(c), n);
  return simpson((x) => f(x, c), m.trai(c), m.phai(c), n);
}

export interface ORiemann {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** giá trị f tại điểm mẫu */
  gt: number;
}

/**
 * Tổng Riemann trên lưới n × n của hình chữ nhật bao: chỉ lấy các ô có điểm mẫu nằm trong D
 * (tương đương lấy tích phân của f·1_D). Điểm mẫu: tâm ô ('giua') hoặc góc dưới trái ('goc').
 */
export function tongRiemann2D(f: Ham2, m: MienPhang, n: number, cach: 'giua' | 'goc' = 'giua') {
  const dx = (m.x[1] - m.x[0]) / n;
  const dy = (m.y[1] - m.y[0]) / n;
  const o: ORiemann[] = [];
  let tong = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x0 = m.x[0] + i * dx;
      const y0 = m.y[0] + j * dy;
      const px = cach === 'giua' ? x0 + dx / 2 : x0;
      const py = cach === 'giua' ? y0 + dy / 2 : y0;
      if (!m.thuoc(px, py)) continue;
      const gt = f(px, py);
      o.push({ x0, y0, x1: x0 + dx, y1: y0 + dy, gt });
      tong += gt * dx * dy;
    }
  }
  return { tong, o, dA: dx * dy };
}

/** Khối lượng m = ∬ ρ và trọng tâm (x̄; ȳ) của bản phẳng D với mật độ ρ. */
export function trongTam(rho: Ham2, m: MienPhang): { m: number; x: number; y: number } {
  const M = tichPhanKep(rho, m, 'dy-dx');
  const Mx = tichPhanKep((x, y) => x * rho(x, y), m, 'dy-dx');
  const My = tichPhanKep((x, y) => y * rho(x, y), m, 'dy-dx');
  return { m: M, x: Mx / M, y: My / M };
}

// ---------------------------------------------------------------- đổi biến

export interface PhepDoiBien {
  id: string;
  ten: string;
  /** (u, v) ↦ (x, y) */
  T: (u: number, v: number) => Diem2;
  /** định thức Jacobi ∂(x, y)/∂(u, v) */
  J: (u: number, v: number) => number;
  /** miền chữ nhật của (u, v) được vẽ */
  u: Diem2;
  v: Diem2;
  tenU: string;
  tenV: string;
  texT: string;
  texJ: string;
  /** khung nhìn mặt phẳng Oxy */
  x: Diem2;
  y: Diem2;
}

export const PHEP_DOI_BIEN: PhepDoiBien[] = [
  {
    id: 'cuc',
    ten: 'toạ độ cực',
    T: (r, t) => [r * Math.cos(t), r * Math.sin(t)],
    J: (r) => r,
    u: [0, 2],
    v: [0, 2 * Math.PI],
    tenU: 'r',
    tenV: 'φ',
    texT: 'x = r\\cos\\varphi,\\ y = r\\sin\\varphi',
    texJ: 'J = r',
    x: [-2.2, 2.2],
    y: [-2.2, 2.2],
  },
  {
    id: 'elip',
    ten: 'toạ độ cực suy rộng (elip)',
    T: (r, t) => [2 * r * Math.cos(t), r * Math.sin(t)],
    J: (r) => 2 * r,
    u: [0, 1],
    v: [0, 2 * Math.PI],
    tenU: 'r',
    tenV: 'φ',
    texT: 'x = 2r\\cos\\varphi,\\ y = r\\sin\\varphi',
    texJ: 'J = 2r',
    x: [-2.2, 2.2],
    y: [-1.6, 1.6],
  },
  {
    id: 'tuyen-tinh',
    ten: 'phép tuyến tính',
    T: (u, v) => [2 * u - v, u + v],
    J: () => 3,
    u: [0, 1],
    v: [0, 1],
    tenU: 'u',
    tenV: 'v',
    texT: 'x = 2u - v,\\ y = u + v',
    texJ: 'J = 3',
    x: [-1.2, 2.2],
    y: [-0.3, 2.3],
  },
  {
    id: 'thuong',
    ten: 'u = y/x, v = x/y²',
    T: (u, v) => [1 / (u * u * v), 1 / (u * v)],
    J: (u, v) => 1 / (u ** 4 * v ** 3),
    u: [1, 3],
    v: [0.5, 2],
    tenU: 'u',
    tenV: 'v',
    texT: 'x = \\dfrac{1}{u^2 v},\\ y = \\dfrac{1}{uv}',
    texJ: 'J = \\dfrac{1}{u^4 v^3}',
    x: [0, 2.1],
    y: [0, 2.1],
  },
];

/** Định thức Jacobi tính bằng sai phân trung tâm. */
export function jacobianSo(T: (u: number, v: number) => Diem2, u: number, v: number, h = 1e-5): number {
  const a = T(u + h, v);
  const b = T(u - h, v);
  const c = T(u, v + h);
  const d = T(u, v - h);
  const xu = (a[0] - b[0]) / (2 * h);
  const yu = (a[1] - b[1]) / (2 * h);
  const xv = (c[0] - d[0]) / (2 * h);
  const yv = (c[1] - d[1]) / (2 * h);
  return xu * yv - xv * yu;
}

/** Ảnh của biên ô [u0; u0 + du] × [v0; v0 + dv] qua T: đa giác k điểm mỗi cạnh. */
export function anhBienO(T: (u: number, v: number) => Diem2, goc: Diem2, kich: Diem2, k = 200): Diem2[] {
  const [u0, v0] = goc;
  const [du, dv] = kich;
  const out: Diem2[] = [];
  for (let i = 0; i < k; i++) out.push(T(u0 + (du * i) / k, v0));
  for (let i = 0; i < k; i++) out.push(T(u0 + du, v0 + (dv * i) / k));
  for (let i = 0; i < k; i++) out.push(T(u0 + du - (du * i) / k, v0 + dv));
  for (let i = 0; i < k; i++) out.push(T(u0, v0 + dv - (dv * i) / k));
  return out;
}

/** Diện tích đa giác (công thức dây giày), lấy trị tuyệt đối. */
export function dienTichDaGiac(p: Diem2[]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
}

/** Diện tích ảnh của một ô lưới (u, v) qua T. */
export function dienTichAnhO(T: (u: number, v: number) => Diem2, goc: Diem2, kich: Diem2, k = 200): number {
  return dienTichDaGiac(anhBienO(T, goc, kich, k));
}

// ---------------------------------------------------------------- tích phân Gauss

/** ∬ e^(−x² − y²) trên hình tròn bán kính R (toạ độ cực): π(1 − e^(−R²)). */
export const gaussHinhTron = (R: number) => Math.PI * (1 - Math.exp(-R * R));

/** ∬ e^(−x² − y²) trên hình vuông [−R; R]² = (∫_{−R}^{R} e^(−x²) dx)². */
export function gaussHinhVuong(R: number): number {
  const I = simpson((x) => Math.exp(-x * x), -R, R, 400);
  return I * I;
}

// ---------------------------------------------------------------- vật thể tròn xoay

/**
 * Vật thể tròn xoay quanh Oz trong toạ độ trụ: 0 ≤ r ≤ R, duoi(r) ≤ z ≤ tren(r).
 * Giả thiết duoi không giảm, tren không tăng theo r (đúng với mọi mẫu), nên mỗi lát ngang là một hình tròn.
 */
export interface VatTheTronXoay {
  id: string;
  ten: string;
  tex: string;
  duoi: (r: number) => number;
  tren: (r: number) => number;
  R: number;
  /** khoảng cao độ của vật thể */
  z: Diem2;
}

export const VAT_THE_MAU: VatTheTronXoay[] = [
  {
    id: 'hai-non',
    ten: 'giữa hai mặt nón',
    tex: '\\sqrt{x^2 + y^2} \\le z \\le 6 - \\sqrt{x^2 + y^2}',
    duoi: (r) => r,
    tren: (r) => 6 - r,
    R: 3,
    z: [0, 6],
  },
  {
    id: 'hai-paraboloid',
    ten: 'giữa hai paraboloid',
    tex: 'x^2 + y^2 \\le z \\le 8 - x^2 - y^2',
    duoi: (r) => r * r,
    tren: (r) => 8 - r * r,
    R: 2,
    z: [0, 8],
  },
  {
    id: 'non-paraboloid',
    ten: 'giữa mặt nón và paraboloid',
    tex: '\\sqrt{x^2 + y^2} \\le z \\le 2 - x^2 - y^2',
    duoi: (r) => r,
    tren: (r) => 2 - r * r,
    R: 1,
    z: [0, 2],
  },
  {
    id: 'cau',
    ten: 'quả cầu bán kính 2',
    tex: 'x^2 + y^2 + z^2 \\le 4',
    duoi: (r) => -sqrt0(4 - r * r),
    tren: (r) => sqrt0(4 - r * r),
    R: 2,
    z: [-2, 2],
  },
];

export interface MatDoKhoi {
  id: string;
  ten: string;
  tex: string;
  rho: (r: number, z: number) => number;
}

export const MAT_DO_KHOI: MatDoKhoi[] = [
  { id: 'mot', ten: 'ρ = 1 (thể tích)', tex: '\\rho = 1', rho: () => 1 },
  { id: 'r', ten: 'ρ = √(x² + y²)', tex: '\\rho = \\sqrt{x^2 + y^2} = r', rho: (r) => r },
  { id: 'r2', ten: 'ρ = x² + y²', tex: '\\rho = x^2 + y^2 = r^2', rho: (r) => r * r },
];

type Rho = MatDoKhoi['rho'];

/** Khối lượng phần r ≤ r0: ∫₀^{r0} ∫_{duoi}^{tren} ρ · 2πr dz dr (cộng dồn các ống trụ). */
export function khoiLuongDenR(v: VatTheTronXoay, rho: Rho, r0: number): number {
  const b = Math.min(Math.max(r0, 0), v.R);
  // đổi biến r = b(1 − (1 − s)²) để khử điểm kỳ dị kiểu căn ở mép r = R (quả cầu)
  const r = (s: number) => b * (1 - (1 - s) * (1 - s));
  return simpson((s) => {
    const rr = r(s);
    const trong = simpson((z) => rho(rr, z), v.duoi(rr), v.tren(rr), 200);
    return 2 * Math.PI * rr * trong * 2 * b * (1 - s);
  }, 0, 1, 400);
}

/** Khối lượng toàn vật thể. */
export const khoiLuongVatThe = (v: VatTheTronXoay, rho: Rho) => khoiLuongDenR(v, rho, v.R);

/** Bán kính lát ngang tại cao độ z: r lớn nhất trong [0; R] có duoi(r) ≤ z ≤ tren(r) (−1 nếu lát rỗng). */
export function banKinhLat(v: VatTheTronXoay, z: number): number {
  const ok = (r: number) => v.duoi(r) <= z + 1e-12 && z <= v.tren(r) + 1e-12;
  if (!ok(0)) return -1;
  if (ok(v.R)) return v.R;
  let a = 0;
  let b = v.R;
  for (let i = 0; i < 60; i++) {
    const c = (a + b) / 2;
    if (ok(c)) a = c;
    else b = c;
  }
  return a;
}

/** "Khối lượng trên một đơn vị cao" của lát ngang z: ∫₀^{b(z)} ρ(r, z) 2πr dr (với ρ = 1 là diện tích lát). */
export function latCatZ(v: VatTheTronXoay, rho: Rho, z: number): number {
  const b = banKinhLat(v, z);
  if (b <= 0) return 0;
  return simpson((r) => 2 * Math.PI * r * rho(r, z), 0, b, 100);
}

/** Khối lượng phần z ≤ z0: cộng dồn các lát ngang. */
export function khoiLuongDenZ(v: VatTheTronXoay, rho: Rho, z0: number): number {
  const b = Math.min(Math.max(z0, v.z[0]), v.z[1]);
  return simpson((z) => latCatZ(v, rho, z), v.z[0], b, 400);
}
