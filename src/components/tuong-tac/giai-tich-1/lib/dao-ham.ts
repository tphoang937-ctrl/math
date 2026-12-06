/**
 * Logic minh hoạ chương 4 (đạo hàm và vi phân) của Giải tích 1:
 * đạo hàm số, vi phân, điểm c của định lý Lagrange, mẫu L'Hôpital,
 * cực trị và điểm uốn, đa thức Taylor (có mẫu Thực chiến).
 */

type F = (x: number) => number;

/** Đạo hàm cấp 1 hoặc 2 bằng sai phân trung tâm, ngoại suy Richardson. */
export function daoHamSo(f: F, x: number, cap: 1 | 2 = 1): number {
  if (cap === 1) {
    const d = (h: number) => (f(x + h) - f(x - h)) / (2 * h);
    const h = 1e-3;
    return (4 * d(h / 2) - d(h)) / 3;
  }
  const d2 = (h: number) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
  const h = 1e-2;
  return (4 * d2(h / 2) - d2(h)) / 3;
}

export interface KetQuaViPhan {
  daoHam: number;
  /** vi phân dy = f′(x₀)·Δx */
  dy: number;
  /** số gia Δy = f(x₀ + Δx) − f(x₀) */
  deltaY: number;
  /** Δy − dy */
  saiSo: number;
}

export function viPhan(f: F, x0: number, dx: number): KetQuaViPhan {
  const daoHam = daoHamSo(f, x0);
  const dy = daoHam * dx;
  const deltaY = f(x0 + dx) - f(x0);
  return { daoHam, dy, deltaY, saiSo: deltaY - dy };
}

/**
 * Tìm các nghiệm của g trên (a; b) theo đổi dấu trên lưới rồi chia đôi; bỏ qua giá trị gần 0.
 * san: ngưỡng tuyệt đối của nhiễu làm tròn (giá trị |g| ≤ san coi như 0, không tính đổi dấu).
 */
function nghiemDoiDau(g: F, a: number, b: number, n: number, san = 0): { x: number; truoc: number }[] {
  const xs: number[] = [];
  const gs: number[] = [];
  for (let i = 1; i < n; i++) {
    const x = a + ((b - a) * i) / n;
    xs.push(x);
    gs.push(g(x));
  }
  const tol = Math.max(san, 1e-12 * Math.max(1e-300, ...gs.map((v) => (Number.isFinite(v) ? Math.abs(v) : 0))));
  const kq: { x: number; truoc: number }[] = [];
  let iTruoc = -1;
  for (let i = 0; i < xs.length; i++) {
    const v = gs[i]!;
    if (!Number.isFinite(v) || Math.abs(v) <= tol) continue;
    if (iTruoc >= 0 && Math.sign(v) !== Math.sign(gs[iTruoc]!)) {
      let lo = xs[iTruoc]!;
      let hi = xs[i]!;
      const sLo = Math.sign(gs[iTruoc]!);
      for (let k = 0; k < 80; k++) {
        const mid = (lo + hi) / 2;
        const gm = g(mid);
        if (gm === 0) {
          lo = hi = mid;
          break;
        }
        if (Math.sign(gm) === sLo) lo = mid;
        else hi = mid;
      }
      kq.push({ x: (lo + hi) / 2, truoc: sLo });
    }
    iTruoc = i;
  }
  return kq;
}

/** Các điểm c ∈ (a; b) có f′(c) bằng hệ số góc cát tuyến (định lý Lagrange). */
export function diemGiaTriTrungBinh(f: F, a: number, b: number, n = 2000): number[] {
  const k = (f(b) - f(a)) / (b - a);
  const tol = 1e-6 * Math.max(1, Math.abs(k));
  if (daoHamHang(f, a, b, k)) return []; // mọi c đều thoả; không liệt kê đổi dấu do nhiễu
  const san = 1e-9 * (1 + Math.abs(f(a)) + Math.abs(f(b)));
  // Đổi dấu của f′ − k qua một điểm không khả vi (góc của |x|) không phải là điểm c; sai phân
  // bước 10⁻³ có thể "làm trơn" góc đó. Kiểm lại f′(c) = k bằng sai phân bước rất nhỏ.
  return nghiemDoiDau((x) => daoHamSo(f, x) - k, a, b, n, san)
    .map((r) => r.x)
    .filter((c) => Math.abs(saiPhanNho(f, c) - k) < tol);
}

/** Sai phân trung tâm bước rất nhỏ (so với bước 10⁻³ của daoHamSo): chỉ dùng để kiểm lại. */
function saiPhanNho(f: F, x: number, h = 1e-7 * Math.max(1, Math.abs(x))): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** Hệ số góc một phía của g tại c đổi dấu thật (từ dấu `truoc` sang dấu ngược lại)? */
function doiDauThat(g: F, c: number, truoc: number, eps: number): boolean {
  const g0 = g(c);
  const trai = g0 - g(c - eps);
  const phai = g(c + eps) - g0;
  return [g0, trai, phai].every(Number.isFinite) && Math.sign(trai) === truoc && Math.sign(phai) === -truoc;
}

/** f′ có hằng bằng k trên (a; b) (đo trên lưới)? Khi đó mọi c đều thoả định lý Lagrange. */
export function daoHamHang(f: F, a: number, b: number, k: number, n = 200): boolean {
  const tol = 1e-6 * Math.max(1, Math.abs(k));
  for (let i = 1; i < n; i++) {
    const v = daoHamSo(f, a + ((b - a) * i) / n);
    if (!(Math.abs(v - k) < tol)) return false;
  }
  return true;
}

export interface MauLopital {
  id: string;
  label: string;
  f: string;
  g: string;
  a: number;
  /** chỉ xét một phía (ví dụ ln x tại 0⁺); bỏ trống là hai phía */
  phia?: 'trai' | 'phai';
  gioiHan: number;
  /** f′/g′ có giới hạn tại a hay không */
  tiSoDaoHamCoGioiHan: boolean;
  tex: string;
  note: string;
}

export const LOPITAL_MAU: MauLopital[] = [
  {
    id: 'sin',
    label: 'sin x / x tại 0',
    f: 'sin(x)',
    g: 'x',
    a: 0,
    gioiHan: 1,
    tiSoDaoHamCoGioiHan: true,
    tex: '\\frac{\\sin x}{x}',
    note: 'f′/g′ = cos x / 1 → 1. Dùng L’Hôpital ở đây là lập luận vòng nếu đạo hàm của sin được suy ra từ chính giới hạn này.',
  },
  {
    id: '1-cos',
    label: '(1 − cos x) / x² tại 0',
    f: '1 - cos(x)',
    g: 'x^2',
    a: 0,
    gioiHan: 0.5,
    tiSoDaoHamCoGioiHan: true,
    tex: '\\frac{1-\\cos x}{x^2}',
    note: 'f′/g′ = sin x / (2x) vẫn là dạng 0/0; áp dụng thêm một lần nữa: cos x / 2 → 1/2.',
  },
  {
    id: 'exp',
    label: '(eˣ − 1 − x) / x² tại 0',
    f: 'exp(x) - 1 - x',
    g: 'x^2',
    a: 0,
    gioiHan: 0.5,
    tiSoDaoHamCoGioiHan: true,
    tex: '\\frac{e^x-1-x}{x^2}',
    note: 'Hai lần L’Hôpital: (eˣ − 1)/(2x) rồi eˣ/2 → 1/2.',
  },
  {
    id: 'arctan-x3',
    label: '(arctan x − x) / x³ tại 0  (Thực chiến)',
    f: 'atan(x) - x',
    g: 'x^3',
    a: 0,
    gioiHan: -1 / 3,
    tiSoDaoHamCoGioiHan: true,
    tex: '\\frac{\\arctan x - x}{x^3}',
    note: 'f′/g′ = (1/(1 + x²) − 1)/(3x²) = −1/(3(1 + x²)) → −1/3.',
  },
  {
    id: 'ln',
    label: 'ln x / (x − 1) tại 1',
    f: 'ln(x)',
    g: 'x - 1',
    a: 1,
    gioiHan: 1,
    tiSoDaoHamCoGioiHan: true,
    tex: '\\frac{\\ln x}{x-1}',
    note: 'f′/g′ = 1/x → 1.',
  },
  {
    id: 'phan-vi-du',
    label: 'x² sin(1/x) / sin x tại 0  (L’Hôpital không dùng được)',
    f: 'x^2*sin(1/x)',
    g: 'sin(x)',
    a: 0,
    gioiHan: 0,
    tiSoDaoHamCoGioiHan: false,
    tex: '\\frac{x^2\\sin(1/x)}{\\sin x}',
    note: 'f/g = (x/sin x)·x sin(1/x) → 1·0 = 0, nhưng f′/g′ = (2x sin(1/x) − cos(1/x))/cos x dao động, không có giới hạn. L’Hôpital chỉ là điều kiện đủ.',
  },
];

export interface DiemCucTri {
  x: number;
  y: number;
  loai: 'cuc-dai' | 'cuc-tieu';
}

/** Cực trị (f′ đổi dấu) và điểm uốn (f″ đổi dấu) của f trên (a; b). */
export function diemDacBiet(f: F, a: number, b: number, n = 2000): { cucTri: DiemCucTri[]; diemUon: number[] } {
  // Sai phân bước 10⁻³ (10⁻² với f″) đặt hai đầu ở hai bên một tiệm cận đứng (1/x, 1/x²) sinh ra
  // đổi dấu giả gần tiệm cận. Kiểm lại ở thang rất nhỏ: cực trị khi f thật sự tăng rồi giảm (hoặc
  // ngược lại) quanh c; điểm uốn khi f′ thật sự đạt cực trị tại c.
  let maxF = 0;
  for (let i = 0; i <= n; i++) {
    const v = Math.abs(f(a + ((b - a) * i) / n));
    if (Number.isFinite(v) && v > maxF) maxF = v;
  }
  // f liên tục tại c: bước nhỏ đi 100 lần thì bước nhảy |f(c + e) − f(c − e)| phải nhỏ đi rõ rệt
  // (qua tiệm cận thì ngược lại, nó lớn lên).
  const lienTuc = (c: number) => {
    const e = 1e-4 * Math.max(1, Math.abs(c));
    const j1 = Math.abs(f(c + e) - f(c - e));
    const j2 = Math.abs(f(c + e / 100) - f(c - e / 100));
    return Number.isFinite(f(c)) && Number.isFinite(j1) && Number.isFinite(j2) && (j2 < j1 / 2 || j2 <= 1e-9 * (1 + maxF));
  };
  const cucTri = nghiemDoiDau((x) => daoHamSo(f, x), a, b, n, 1e-9 * (1 + maxF))
    .filter((r) => lienTuc(r.x))
    .filter((r) => doiDauThat(f, r.x, r.truoc, 1e-7 * Math.max(1, Math.abs(r.x))))
    .map((r): DiemCucTri => ({ x: r.x, y: f(r.x), loai: r.truoc > 0 ? 'cuc-dai' : 'cuc-tieu' }));
  const f1 = (x: number) => saiPhanNho(f, x, 1e-5 * Math.max(1, Math.abs(x)));
  const diemUon = nghiemDoiDau((x) => daoHamSo(f, x, 2), a, b, n, 1e-7 * (1 + maxF))
    .filter((r) => lienTuc(r.x))
    .filter((r) => doiDauThat(f1, r.x, r.truoc, 1e-3 * Math.max(1, Math.abs(r.x))))
    .map((r) => r.x);
  return { cucTri, diemUon };
}

export interface MauTaylor {
  id: string;
  label: string;
  f: string;
  x0: number;
  /** hệ số thứ k: f⁽ᵏ⁾(x₀)/k! */
  heSo: (k: number) => number;
  view: { x: [number, number]; y: [number, number] };
  note: string;
}

const giaiThua = (k: number) => {
  let p = 1;
  for (let i = 2; i <= k; i++) p *= i;
  return p;
};

/** Hệ số nhị thức suy rộng C(μ, k) = μ(μ − 1)…(μ − k + 1)/k! */
const nhiThuc = (mu: number, k: number) => {
  let p = 1;
  for (let j = 0; j < k; j++) p *= (mu - j) / (j + 1);
  return p;
};

export const TAYLOR_MAU: MauTaylor[] = [
  { id: 'exp', label: 'eˣ tại 0', f: 'exp(x)', x0: 0, heSo: (k) => 1 / giaiThua(k), view: { x: [-4, 3], y: [-2, 12] }, note: 'eˣ = 1 + x + x²/2! + … ; đa thức Taylor hội tụ về eˣ tại mọi x.' },
  { id: 'sin', label: 'sin x tại 0', f: 'sin(x)', x0: 0, heSo: (k) => (k % 2 === 1 ? (-1) ** ((k - 1) / 2) / giaiThua(k) : 0), view: { x: [-7, 7], y: [-2, 2] }, note: 'Chỉ có luỹ thừa lẻ vì sin là hàm lẻ; tăng bậc thì vùng xấp xỉ tốt rộng dần.' },
  { id: 'cos', label: 'cos x tại 0', f: 'cos(x)', x0: 0, heSo: (k) => (k % 2 === 0 ? (-1) ** (k / 2) / giaiThua(k) : 0), view: { x: [-7, 7], y: [-2, 2] }, note: 'Chỉ có luỹ thừa chẵn vì cos là hàm chẵn.' },
  { id: 'ln', label: 'ln(1 + x) tại 0', f: 'ln(1 + x)', x0: 0, heSo: (k) => (k === 0 ? 0 : (-1) ** (k + 1) / k), view: { x: [-0.95, 2.5], y: [-3, 2] }, note: 'Chỉ xấp xỉ tốt khi −1 < x ≤ 1: với x > 1, tăng bậc lại làm sai số lớn hơn (bán kính hội tụ bằng 1, chương 6).' },
  { id: 'atan', label: 'arctan x tại 0', f: 'atan(x)', x0: 0, heSo: (k) => (k % 2 === 1 ? (-1) ** ((k - 1) / 2) / k : 0), view: { x: [-2.5, 2.5], y: [-2, 2] }, note: 'arctan x = x − x³/3 + x⁵/5 − …; giải thích vì sao (arctan x − x)/x³ → −1/3.' },
  { id: 'x-e2x', label: 'x·e²ˣ tại 0  (Thực chiến)', f: 'x*exp(2*x)', x0: 0, heSo: (k) => (k === 0 ? 0 : 2 ** (k - 1) / giaiThua(k - 1)), view: { x: [-2, 1], y: [-1, 6] }, note: 'Nhân x với khai triển e²ˣ = 1 + 2x + 2x² + …: x + 2x² + 2x³ + o(x³).' },
  { id: 'e2x-tai-1', label: 'e²ˣ tại x₀ = 1  (Thực chiến)', f: 'exp(2*x)', x0: 1, heSo: (k) => (Math.exp(2) * 2 ** k) / giaiThua(k), view: { x: [-0.5, 2], y: [-5, 50] }, note: 'f⁽ᵏ⁾(x) = 2ᵏe²ˣ nên hệ số là e²·2ᵏ/k!, khai triển theo luỹ thừa của (x − 1).' },
  { id: 'can-1-tru-x', label: '√(1 − x) tại 0  (Thực chiến)', f: 'sqrt(1 - x)', x0: 0, heSo: (k) => nhiThuc(0.5, k) * (-1) ** k, view: { x: [-3, 0.99], y: [-1, 3] }, note: '(1 + u)^(1/2) với u = −x: 1 − x/2 − x²/8 + o(x²).' },
];

/** Giá trị đa thức Taylor bậc n của mẫu tại x. */
export function giaTriTaylor(m: MauTaylor, n: number, x: number): number {
  let s = 0;
  let p = 1;
  const t = x - m.x0;
  for (let k = 0; k <= n; k++) {
    s += m.heSo(k) * p;
    p *= t;
  }
  return s;
}
