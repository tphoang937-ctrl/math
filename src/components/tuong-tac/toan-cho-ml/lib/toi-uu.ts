/**
 * Logic số cho chương Tối ưu (Toán cho ML):
 * - Tập lồi và kiểm tra đoạn thẳng nằm trong tập
 * - Hàm lồi: dây cung nằm trên đồ thị, tiếp tuyến nằm dưới đồ thị
 * - Hướng giảm gradient cho hàm lồi L-trơn, μ-lồi mạnh và hàm không lồi
 * - Armijo backtracking, quán tính (Momentum), SGD lô nhỏ và cận hội tụ lý thuyết.
 */

export type Diem2 = [number, number];

export interface MauTap {
  id: string;
  ten: string;
  loi: boolean;
  trong: (x: number, y: number) => boolean;
  khung: [Diem2, Diem2];
  macDinh: [Diem2, Diem2];
  /** Các đường kín (đa giác hoặc đường tròn) để vẽ hình nền trong SVG. */
  duongBien: () => { ngoai: Diem2[]; lo?: Diem2[] };
  ghiChu: string;
}

function diemDuongTron(r: number, n = 96): Diem2[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [r * Math.cos(t), r * Math.sin(t)];
  });
}

export const MAU_TAP: MauTap[] = [
  {
    id: 'dia-tron',
    ten: 'Hình tròn x² + y² ≤ 2,25 (lồi)',
    loi: true,
    trong: (x, y) => x * x + y * y <= 2.25 + 1e-9,
    khung: [
      [-2.2, 2.2],
      [-2.2, 2.2],
    ],
    macDinh: [
      [-1.0, -0.6],
      [0.9, 0.8],
    ],
    duongBien: () => ({ ngoai: diemDuongTron(1.5) }),
    ghiChu: 'Mọi dây cung nối hai điểm trong hình tròn đều nằm trọn bên trong (bất đẳng thức tam giác).',
  },
  {
    id: 'da-giac',
    ten: 'Đa diện lồi (giao 4 nửa không gian)',
    loi: true,
    trong: (x, y) => x >= -1.5 - 1e-9 && y >= -1.2 - 1e-9 && 2 * x + y <= 2.2 + 1e-9 && -x + 2 * y <= 2.2 + 1e-9,
    khung: [
      [-2.2, 2.2],
      [-2.2, 2.2],
    ],
    macDinh: [
      [-1.0, -0.8],
      [0.8, 0.3],
    ],
    duongBien: () => ({
      ngoai: [
        [-1.5, -1.2],
        [1.7, -1.2],
        [0.44, 1.32],
        [-1.5, 0.35],
      ],
    }),
    ghiChu: 'Mỗi ràng buộc tuyến tính cắt ra một nửa không gian lồi; giao hữu hạn các tập lồi vẫn là tập lồi.',
  },
  {
    id: 'vanh-khan',
    ten: 'Hình vành khăn 0,64 ≤ x² + y² ≤ 3,24 (không lồi)',
    loi: false,
    trong: (x, y) => {
      const r2 = x * x + y * y;
      return r2 >= 0.64 - 1e-9 && r2 <= 3.24 + 1e-9;
    },
    khung: [
      [-2.2, 2.2],
      [-2.2, 2.2],
    ],
    macDinh: [
      [-1.2, 0.2],
      [1.2, 0.2],
    ],
    duongBien: () => ({ ngoai: diemDuongTron(1.8), lo: diemDuongTron(0.8) }),
    ghiChu: 'Lấy hai điểm đối diện nhau qua lỗ hổng ở giữa: đoạn thẳng nối chúng đi ra ngoài tập (tô đỏ).',
  },
  {
    id: 'chu-l',
    ten: 'Hình chữ L (không lồi)',
    loi: false,
    trong: (x, y) => x >= -1.5 - 1e-9 && x <= 1.5 + 1e-9 && y >= -1.5 - 1e-9 && y <= 1.5 + 1e-9 && !(x > 1e-9 && y > 1e-9),
    khung: [
      [-2.2, 2.2],
      [-2.2, 2.2],
    ],
    macDinh: [
      [-0.6, 1.0],
      [1.0, -0.6],
    ],
    duongBien: () => ({
      ngoai: [
        [-1.5, -1.5],
        [1.5, -1.5],
        [1.5, 0],
        [0, 0],
        [0, 1.5],
        [-1.5, 1.5],
      ],
    }),
    ghiChu: 'Một điểm ở nhánh trên, một điểm ở nhánh phải: trung điểm rơi vào góc lõm ngoài hình.',
  },
];

export function diemNoi(a: Diem2, b: Diem2, lambda: number): Diem2 {
  return [(1 - lambda) * a[0] + lambda * b[0], (1 - lambda) * a[1] + lambda * b[1]];
}

export interface KetQuaDoanTap {
  hopLe: boolean;
  viPham: Diem2[];
  tiLeViPham: number;
  diemViPhamDau?: Diem2;
}

export function doanTrongTap(trong: (x: number, y: number) => boolean, a: Diem2, b: Diem2, n = 120): KetQuaDoanTap {
  const viPham: Diem2[] = [];
  for (let i = 0; i <= n; i++) {
    const p = diemNoi(a, b, i / n);
    if (!trong(p[0], p[1])) viPham.push(p);
  }
  return {
    hopLe: viPham.length === 0,
    viPham,
    tiLeViPham: viPham.length / (n + 1),
    diemViPhamDau: viPham[0],
  };
}

export interface MauHamLoi {
  id: string;
  ten: string;
  f: (x: number) => number;
  df: (x: number) => number;
  loi: boolean;
  khaVi: boolean;
  x: Diem2;
  y: Diem2;
  a0: number;
  b0: number;
  x0: number;
  ghiChu: string;
}

function softplus(x: number): number {
  return x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x));
}

function sigmoid(x: number): number {
  return x >= 0 ? 1 / (1 + Math.exp(-x)) : Math.exp(x) / (1 + Math.exp(x));
}

export const MAU_HAM_LOI: MauHamLoi[] = [
  {
    id: 'parabol',
    ten: 'f(x) = ½x² (lồi mạnh, μ = 1)',
    f: (x) => 0.5 * x * x,
    df: (x) => x,
    loi: true,
    khaVi: true,
    x: [-3, 3],
    y: [-1, 5],
    a0: -1.8,
    b0: 2.0,
    x0: -0.8,
    ghiChu: 'f″(x) = 1 > 0 khắp nơi: mọi dây cung nằm hẳn trên đồ thị và mọi tiếp tuyến nằm hẳn dưới đồ thị.',
  },
  {
    id: 'mu',
    ten: 'f(x) = e^(0,6x) (lồi chặt)',
    f: (x) => Math.exp(0.6 * x),
    df: (x) => 0.6 * Math.exp(0.6 * x),
    loi: true,
    khaVi: true,
    x: [-3, 3],
    y: [-0.5, 6.5],
    a0: -2.0,
    b0: 2.2,
    x0: 0.5,
    ghiChu: 'f″(x) = 0,36 e^(0,6x) > 0: lồi chặt dù không lồi mạnh trên ℝ (độ cong tiến tới 0 khi x → −∞).',
  },
  {
    id: 'logistic',
    ten: 'f(x) = ln(1 + eˣ) (mất mát logistic)',
    f: softplus,
    df: sigmoid,
    loi: true,
    khaVi: true,
    x: [-3.5, 3.5],
    y: [-0.5, 4],
    a0: -2.2,
    b0: 2.4,
    x0: 0,
    ghiChu: 'f″(x) = σ(x)(1 − σ(x)) ∈ (0; 0,25]: lồi chặt và ¼-trơn, nền tảng của hồi quy logistic.',
  },
  {
    id: 'tri-tuyet-doi',
    ten: 'f(x) = |x| (lồi, không khả vi tại 0)',
    f: (x) => Math.abs(x),
    df: (x) => (x > 0 ? 1 : x < 0 ? -1 : 0),
    loi: true,
    khaVi: false,
    x: [-3, 3],
    y: [-0.5, 3.5],
    a0: -2.0,
    b0: 1.8,
    x0: 1.0,
    ghiChu: 'Hàm lồi vẫn có thể có góc nhọn (x = 0): dây cung luôn nằm trên đồ thị; tại x₀ = 0 có cả dải đường tựa hệ số góc trong [−1; 1].',
  },
  {
    id: 'bac-ba',
    ten: 'f(x) = x³ − 3x (không lồi)',
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    loi: false,
    khaVi: true,
    x: [-2.6, 2.6],
    y: [-4.5, 4.5],
    a0: -2.0,
    b0: 0.4,
    x0: 1.0,
    ghiChu: 'Dây cung đi xuống dưới đồ thị trên phần x < 0 (chỗ f″ < 0); tiếp tuyến tại x₀ = 1 cắt xuyên qua đồ thị ở x < −2.',
  },
  {
    id: 'hai-gieng',
    ten: 'f(x) = (x² − 1)² (không lồi, hai đáy)',
    f: (x) => (x * x - 1) ** 2,
    df: (x) => 4 * x * (x * x - 1),
    loi: false,
    khaVi: true,
    x: [-2, 2],
    y: [-0.5, 3],
    a0: -1.1,
    b0: 1.1,
    x0: 0,
    ghiChu: 'Nối hai cực tiểu x = −1 và x = 1 bằng một dây cung ngang y = 0: ở giữa đồ thị nhô lên cao (y = 1), vi phạm bất đẳng thức lồi.',
  },
];

export function giaTriDayCung(f: (x: number) => number, a: number, b: number, lambda: number) {
  const xLam = (1 - lambda) * a + lambda * b;
  const yDayCung = (1 - lambda) * f(a) + lambda * f(b);
  const yHam = f(xLam);
  return { xLam, yDayCung, yHam, chenhLech: yDayCung - yHam };
}

/** Trả về các đoạn điểm [x, y] trên dây cung nằm phía dưới đồ thị (vi phạm tính lồi). */
export function kiemTraDayCung(f: (x: number) => number, a: number, b: number, n = 120): Diem2[][] {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (hi - lo < 1e-9) return [];
  const flo = f(lo);
  const fhi = f(hi);
  const doan: Diem2[][] = [];
  let hienTai: Diem2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = lo + t * (hi - lo);
    const yC = (1 - t) * flo + t * fhi;
    const yF = f(x);
    if (yC < yF - 1e-6) {
      hienTai.push([x, yC]);
    } else if (hienTai.length > 0) {
      if (hienTai.length >= 2) doan.push(hienTai);
      hienTai = [];
    }
  }
  if (hienTai.length >= 2) doan.push(hienTai);
  return doan;
}

export function giaTriTiepTuyen(f: (x: number) => number, df: (x: number) => number, x0: number, x: number): number {
  return f(x0) + df(x0) * (x - x0);
}

/** Trả về các đoạn trên đồ thị f(x) nằm dưới tiếp tuyến tại x₀ (vi phạm tiêu chuẩn bậc nhất). */
export function kiemTraTiepTuyen(f: (x: number) => number, df: (x: number) => number, x0: number, [lo, hi]: Diem2, n = 160): Diem2[][] {
  const doan: Diem2[][] = [];
  let hienTai: Diem2[] = [];
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n;
    const yT = giaTriTiepTuyen(f, df, x0, x);
    const yF = f(x);
    if (yF < yT - 1e-6) {
      hienTai.push([x, yF]);
    } else if (hienTai.length > 0) {
      if (hienTai.length >= 2) doan.push(hienTai);
      hienTai = [];
    }
  }
  if (hienTai.length >= 2) doan.push(hienTai);
  return doan;
}

export type PhuongPhapGD = 'gd' | 'momentum' | 'armijo' | 'sgd';

export interface ThanhPhanTong {
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => Diem2;
}

export interface MauGD {
  id: string;
  ten: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => Diem2;
  x: Diem2;
  y: Diem2;
  z: Diem2;
  soMuc: number;
  fMin: number;
  xStar?: Diem2;
  loi: boolean;
  L?: number;
  mu?: number;
  /** Cho hàm bậc hai: [a, b, c] của H = [[a, b], [b, c]] */
  hesse?: [number, number, number];
  diem0: Diem2;
  eta0: number;
  etaMin: number;
  etaMax: number;
  thanhPhan?: ThanhPhanTong[];
  ghiChu: string;
}

const DU_LIEU_LOGISTIC: { u: number; y: number }[] = [
  { u: -2, y: 0 },
  { u: -1, y: 0 },
  { u: 1, y: 1 },
  { u: 2, y: 1 },
];
const LAMBDA_REG = 0.1;

function timCucTieuLogistic(): { xStar: Diem2; fMin: number } {
  // Do đối xứng dữ liệu: b* = 0, giải 1D: ½(−2/(1+e^{2w}) − 1/(1+e^w)) + 0.1 w = 0
  let w = 1.0;
  for (let i = 0; i < 20; i++) {
    const s2 = sigmoid(2 * w);
    const s1 = sigmoid(w);
    const g = 0.5 * (2 * (s2 - 1) + (s1 - 1)) + LAMBDA_REG * w;
    const h = 0.5 * (4 * s2 * (1 - s2) + s1 * (1 - s1)) + LAMBDA_REG;
    w -= g / h;
  }
  const fMin = 0.5 * (softplus(-2 * w) + softplus(-w)) + 0.5 * LAMBDA_REG * w * w;
  return { xStar: [w, 0], fMin };
}

const LOGISTIC_STAR = timCucTieuLogistic();

const LOGISTIC_THANH_PHAN: ThanhPhanTong[] = DU_LIEU_LOGISTIC.map(({ u, y }) => ({
  f: (w, b) => {
    const z = w * u + b;
    return softplus(z) - y * z + 0.5 * LAMBDA_REG * (w * w + b * b);
  },
  grad: (w, b) => {
    const p = sigmoid(w * u + b);
    const e = p - y;
    return [e * u + LAMBDA_REG * w, e + LAMBDA_REG * b];
  },
}));

export const MAU_GD: MauGD[] = [
  {
    id: 'bat-nghieng',
    ten: 'Bát nghiêng ½(5x² − 8xy + 5y²) (μ = 1, L = 9, κ = 9)',
    f: (x, y) => 0.5 * (5 * x * x - 8 * x * y + 5 * y * y),
    grad: (x, y) => [5 * x - 4 * y, -4 * x + 5 * y],
    x: [-3, 3],
    y: [-2.6, 2.6],
    z: [0, 32],
    soMuc: 14,
    fMin: 0,
    xStar: [0, 0],
    loi: true,
    mu: 1,
    L: 9,
    hesse: [5, -4, 5],
    diem0: [2.2, 0.4],
    eta0: 0.11,
    etaMin: 0.01,
    etaMax: 0.3,
    ghiChu: 'Trục chính xoay 45°; trị riêng 1 và 9 nên 1/L = 1/9 ≈ 0,111, ngưỡng hội tụ 2/L = 2/9 ≈ 0,222, bước tối ưu 2/(μ+L) = 0,2.',
  },
  {
    id: 'bat-det',
    ten: 'Bát dẹt ½(x² + 16y²) (μ = 1, L = 16, κ = 16)',
    f: (x, y) => 0.5 * (x * x + 16 * y * y),
    grad: (x, y) => [x, 16 * y],
    x: [-3, 3],
    y: [-2.2, 2.2],
    z: [0, 28],
    soMuc: 14,
    fMin: 0,
    xStar: [0, 0],
    loi: true,
    mu: 1,
    L: 16,
    hesse: [1, 0, 16],
    diem0: [-2.4, 1.2],
    eta0: 0.06,
    etaMin: 0.005,
    etaMax: 0.16,
    ghiChu: 'Số điều kiện κ = 16: ngưỡng 2/L = 0,125. Quỹ đạo zig-zag mạnh khi η gần 0,11; quán tính giúp triệt tiêu dao động dọc trục y.',
  },
  {
    id: 'hoi-quy-logistic',
    ten: 'Hồi quy logistic L2 (L = 0,725, μ = 0,1, tổng 4 điểm)',
    f: (w, b) => LOGISTIC_THANH_PHAN.reduce((s, tp) => s + tp.f(w, b), 0) / LOGISTIC_THANH_PHAN.length,
    grad: (w, b) => {
      let gx = 0;
      let gy = 0;
      for (const tp of LOGISTIC_THANH_PHAN) {
        const g = tp.grad(w, b);
        gx += g[0];
        gy += g[1];
      }
      return [gx / LOGISTIC_THANH_PHAN.length, gy / LOGISTIC_THANH_PHAN.length];
    },
    x: [-3, 4],
    y: [-2.5, 2.5],
    z: [0.3, 4.5],
    soMuc: 14,
    fMin: LOGISTIC_STAR.fMin,
    xStar: LOGISTIC_STAR.xStar,
    loi: true,
    mu: LAMBDA_REG,
    L: 0.725,
    diem0: [-2.0, 1.5],
    eta0: 1.0,
    etaMin: 0.05,
    etaMax: 3.5,
    thanhPhan: LOGISTIC_THANH_PHAN,
    ghiChu: 'Hàm mất mát thật của học máy (không phải đa thức bậc hai): L-trơn với L = 0,725 (độ cong lớn nhất, đạt tại gốc) và 0,1-lồi mạnh; có thể thử SGD lô nhỏ trên 4 điểm dữ liệu. Ở đây 2/L không phải ngưỡng phân kỳ: gần x* độ cong nhỏ hơn L nhiều nên η > 2/L vẫn có thể hội tụ; lý thuyết chỉ bảo đảm f giảm mỗi bước khi η < 2/L.',
  },
  {
    id: 'rosenbrock',
    ten: 'Thung lũng Rosenbrock (không lồi)',
    f: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2,
    grad: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)],
    x: [-2, 2],
    y: [-1, 3],
    z: [0, 36],
    soMuc: 16,
    fMin: 0,
    xStar: [1, 1],
    loi: false,
    diem0: [-1.4, 2.2],
    eta0: 0.015,
    etaMin: 0.001,
    etaMax: 0.05,
    ghiChu: 'Hàm không lồi kinh điển: gradient chỉ đưa nhanh xuống đáy parabol y = x² rồi bò rất chậm dọc thung lũng hẹp tới (1; 1).',
  },
];

function boSinhNgauNhien(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface TuyChonGD {
  phuongPhap: PhuongPhapGD;
  eta: number;
  soBuoc: number;
  gamma?: number;
  coLo?: number;
  hatGiong?: number;
  nguongPhanKy?: number;
  tol?: number;
}

export function chayGD(mau: MauGD, x0: Diem2, opts: TuyChonGD): Diem2[] {
  const {
    phuongPhap,
    eta,
    soBuoc,
    gamma = 0.7,
    coLo = 2,
    hatGiong = 7,
    nguongPhanKy = 1e4,
    tol = 1e-8,
  } = opts;
  const q: Diem2[] = [[x0[0], x0[1]]];
  let p: Diem2 = [x0[0], x0[1]];
  let v: Diem2 = [0, 0];
  const rng = boSinhNgauNhien(hatGiong);

  for (let k = 0; k < soBuoc; k++) {
    const g = mau.grad(p[0], p[1]);
    const normG = Math.hypot(g[0], g[1]);
    if (!Number.isFinite(normG)) break;
    if (phuongPhap !== 'sgd' && normG < tol) break;

    if (phuongPhap === 'gd') {
      p = [p[0] - eta * g[0], p[1] - eta * g[1]];
    } else if (phuongPhap === 'momentum') {
      v = [gamma * v[0] + g[0], gamma * v[1] + g[1]];
      p = [p[0] - eta * v[0], p[1] - eta * v[1]];
    } else if (phuongPhap === 'armijo') {
      let step = eta;
      const fx = mau.f(p[0], p[1]);
      const c = 1e-4;
      for (let j = 0; j < 40; j++) {
        const nx = p[0] - step * g[0];
        const ny = p[1] - step * g[1];
        const fn = mau.f(nx, ny);
        if (Number.isFinite(fn) && fn <= fx - c * step * normG * normG) break;
        step *= 0.5;
      }
      p = [p[0] - step * g[0], p[1] - step * g[1]];
    } else {
      const ds = mau.thanhPhan;
      let sg: Diem2 = g;
      if (ds && ds.length > 0) {
        const b = Math.min(ds.length, Math.max(1, Math.round(coLo)));
        const idx = Array.from({ length: ds.length }, (_, i) => i);
        for (let i = 0; i < b; i++) {
          const j = i + Math.floor(rng() * (ds.length - i));
          [idx[i], idx[j]] = [idx[j]!, idx[i]!];
        }
        let gx = 0;
        let gy = 0;
        for (let i = 0; i < b; i++) {
          const gi = ds[idx[i]!]!.grad(p[0], p[1]);
          gx += gi[0];
          gy += gi[1];
        }
        sg = [gx / b, gy / b];
      }
      p = [p[0] - eta * sg[0], p[1] - eta * sg[1]];
    }

    q.push(p);
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0], p[1]) > nguongPhanKy) break;
  }
  return q;
}

export type TrangThaiGD = 'hoi-tu' | 'dao-dong' | 'phan-ky' | 'dang-giam';

export function phanLoaiQuyDao(q: Diem2[], mau: MauGD, { nguongPhanKy = 1e4, tol = 1e-4 } = {}): TrangThaiGD {
  const k = q.length - 1;
  const cuoi = q[k]!;
  if (!Number.isFinite(cuoi[0]) || !Number.isFinite(cuoi[1]) || Math.hypot(cuoi[0], cuoi[1]) > nguongPhanKy) {
    return 'phan-ky';
  }
  const gCuoi = mau.grad(cuoi[0], cuoi[1]);
  if (!Number.isFinite(gCuoi[0]) || !Number.isFinite(gCuoi[1])) return 'phan-ky';
  if (Math.hypot(gCuoi[0], gCuoi[1]) < tol) return 'hoi-tu';

  if (k >= 2) {
    const f0 = mau.f(q[0]![0], q[0]![1]);
    const fk = mau.f(cuoi[0], cuoi[1]);
    const fk1 = mau.f(q[k - 1]![0], q[k - 1]![1]);
    const fk2 = mau.f(q[k - 2]![0], q[k - 2]![1]);
    const d1x = q[k]![0] - q[k - 1]![0];
    const d1y = q[k]![1] - q[k - 1]![1];
    const d0x = q[k - 1]![0] - q[k - 2]![0];
    const d0y = q[k - 1]![1] - q[k - 2]![1];
    const nguocChieu = d1x * d0x + d1y * d0y < 0;
    if (fk > f0 * 4 + 100 && fk > fk1 && fk1 > fk2) return 'phan-ky';
    // Dao động: bước cuối đổi chiều và sai số f − f* gần như không giảm trên một cửa sổ vài bước.
    // So trên cửa sổ (thay vì 2 bước) để: (i) η = 2/L, khi thành phần thoải tắt dần còn thành phần dốc
    // đổi dấu mãi, vẫn nhận ra dao động; (ii) quán tính vọt qua đáy một bước mà vẫn giảm mạnh thì không bị coi là dao động.
    const cuaSo = Math.min(k, 10);
    const truoc = q[k - cuaSo]!;
    const saiSoTruoc = mau.f(truoc[0], truoc[1]) - mau.fMin;
    const saiSo = fk - mau.fMin;
    if (nguocChieu && saiSo >= 0.95 * saiSoTruoc) return 'dao-dong';
  }
  return 'dang-giam';
}

/** Cận hội tụ cho hàm lồi L-trơn với 0 < η ≤ 1/L: f(x_k) − f* ≤ ‖x₀ − x*‖² / (2ηk). */
export function canLoiTron(L: number, dist0: number, eta: number, k: number): number {
  if (k <= 0 || eta <= 0 || eta > 1 / L + 1e-12) return NaN;
  return (dist0 * dist0) / (2 * eta * k);
}

/** Cận hội tụ tuyến tính cho hàm μ-lồi mạnh và L-trơn với 0 < η ≤ 1/L. */
export function canLoiManh(L: number, mu: number, dist0: number, eta: number, k: number): number {
  if (k < 0 || eta <= 0 || eta > 1 / L + 1e-12) return NaN;
  return 0.5 * L * Math.pow(1 - eta * mu, k) * dist0 * dist0;
}

/** Trung bình của tất cả C_n^b gradient lô nhỏ cỡ b: phải bằng đúng gradient toàn phần (tính không chệch). */
export function uclnGradientSgdKyVong(thanhPhan: ThanhPhanTong[], w: Diem2, coLo: number): Diem2 {
  const n = thanhPhan.length;
  const b = Math.min(n, Math.max(1, coLo));
  let tongX = 0;
  let tongY = 0;
  let dem = 0;
  const chon: number[] = [];
  const duyet = (start: number) => {
    if (chon.length === b) {
      let gx = 0;
      let gy = 0;
      for (const i of chon) {
        const gi = thanhPhan[i]!.grad(w[0], w[1]);
        gx += gi[0];
        gy += gi[1];
      }
      tongX += gx / b;
      tongY += gy / b;
      dem++;
      return;
    }
    for (let i = start; i < n; i++) {
      chon.push(i);
      duyet(i + 1);
      chon.pop();
    }
  };
  duyet(0);
  return [tongX / dem, tongY / dem];
}
