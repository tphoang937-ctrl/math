/**
 * Logic minh hoạ chương 5 (tích phân) của Giải tích 1: tích phân số, họ nguyên hàm,
 * đổi biến, tổng Darboux, giá trị trung bình, hàm tích luỹ (cận trên biến thiên),
 * thể tích tròn xoay, độ dài cung, tích phân suy rộng.
 */
import { simpson } from '../../../../lib/math/calculus';
import { compileFn } from '../../../../lib/expr';

type F = (x: number) => number;
type Khung = { x: [number, number]; y: [number, number] };

/** ∫ₐᵇ f bằng Simpson; a > b cho giá trị đổi dấu, a = b cho 0. */
export function tichPhanSo(f: F, a: number, b: number, n = 2000): number {
  if (a === b) return 0;
  return simpson(f, a, b, n);
}

/* ---------------- Nguyên hàm ---------------- */

export interface MauNguyenHam {
  id: string;
  label: string;
  /** hàm dưới dấu tích phân */
  f: string;
  /** một nguyên hàm (đúng) */
  F: string;
  /** các khoảng xác định rời nhau; trên mỗi khoảng hằng số C độc lập */
  khoang: [number, number][];
  view: Khung;
  note: string;
}

export const NGUYEN_HAM_MAU: MauNguyenHam[] = [
  {
    id: 'x2',
    label: 'f(x) = x²',
    f: 'x^2',
    F: 'x^3/3',
    khoang: [[-Infinity, Infinity]],
    view: { x: [-2.5, 2.5], y: [-5, 5] },
    note: 'Mọi nguyên hàm có dạng x³/3 + C: cùng một hình dạng, chỉ tịnh tiến theo phương thẳng đứng.',
  },
  {
    id: 'cos',
    label: 'f(x) = cos x',
    f: 'cos(x)',
    F: 'sin(x)',
    khoang: [[-Infinity, Infinity]],
    view: { x: [-6.5, 6.5], y: [-4, 4] },
    note: 'Nguyên hàm sin x + C: tiếp tuyến nằm ngang đúng ở những chỗ cos x = 0.',
  },
  {
    id: 'mu',
    label: 'f(x) = eˣ',
    f: 'exp(x)',
    F: 'exp(x)',
    khoang: [[-Infinity, Infinity]],
    view: { x: [-3, 2], y: [-3, 8] },
    note: 'eˣ là nguyên hàm của chính nó; eˣ + C với C ≠ 0 cũng là nguyên hàm nhưng không còn bằng f.',
  },
  {
    id: 'nghich-dao',
    label: 'f(x) = 1/x',
    f: '1/x',
    F: 'ln(abs(x))',
    khoang: [
      [-Infinity, 0],
      [0, Infinity],
    ],
    view: { x: [-4, 4], y: [-4, 4] },
    note: 'Miền xác định gồm hai khoảng rời nhau, nên hằng số ở bên trái và bên phải có thể khác nhau: ln|x| + C₁ (x < 0), ln|x| + C₂ (x > 0).',
  },
];

/* ---------------- Đổi biến ---------------- */

export interface MauDoiBien {
  id: string;
  label: string;
  /** hàm theo t (viết bằng biến x): h(t) = f(g(t))·g′(t) */
  h: string;
  /** u = g(t) */
  g: string;
  /** hàm theo u (viết bằng biến x) */
  f: string;
  alpha: number;
  /** cận trên mặc định */
  beta: number;
  betaMax: number;
  /** giá trị đúng của tích phân với cận mặc định (nếu có) */
  giaTri?: number;
  /** công thức hiển thị */
  texH: string;
  texF: string;
  texG: string;
  viewT: Khung;
  viewU: Khung;
  note: string;
}

export const DOI_BIEN_MAU: MauDoiBien[] = [
  {
    id: 'cos-t2',
    label: '∫ 2t cos(t²) dt',
    h: '2*x*cos(x^2)',
    g: 'x^2',
    f: 'cos(x)',
    alpha: 0,
    beta: Math.sqrt(Math.PI / 2),
    betaMax: 2.5,
    giaTri: 1,
    texH: '2t\\cos(t^2)',
    texF: '\\cos u',
    texG: 'u = t^2',
    viewT: { x: [-0.1, 2.6], y: [-5.5, 3] },
    viewU: { x: [-0.2, 6.5], y: [-1.3, 1.3] },
    note: 'Bên trái hàm dao động ngày càng nhanh theo t; bên phải chỉ là cos u. Hai diện tích có dấu luôn bằng nhau.',
  },
  {
    id: 'can',
    label: '∫ t√(1 + t²) dt',
    h: 'x*sqrt(1+x^2)',
    g: '1+x^2',
    f: 'sqrt(x)/2',
    alpha: 0,
    beta: Math.sqrt(3),
    betaMax: 2.5,
    giaTri: 7 / 3,
    texH: 't\\sqrt{1+t^2}',
    texF: '\\tfrac12\\sqrt u',
    texG: 'u = 1 + t^2',
    viewT: { x: [-0.1, 2.6], y: [-0.3, 7] },
    viewU: { x: [-0.2, 7.5], y: [-0.2, 1.6] },
    note: 'Đổi biến làm khoảng lấy tích phân đổi theo: t chạy từ 0 tới β thì u chạy từ 1 tới 1 + β².',
  },
  {
    id: 'mu-arctan',
    label: '∫ 2e^(arctan t)·arctan t/(1 + t²) dt (Thực chiến)',
    h: '2*exp(atan(x))*atan(x)/(1+x^2)',
    g: 'atan(x)',
    f: '2*x*exp(x)',
    alpha: 0,
    beta: 1,
    betaMax: 4,
    giaTri: 2 * ((Math.PI / 4 - 1) * Math.exp(Math.PI / 4) + 1),
    texH: '\\dfrac{2e^{\\arctan t}\\arctan t}{1+t^2}',
    texF: '2ue^u',
    texG: 'u = \\arctan t',
    viewT: { x: [-0.1, 4.1], y: [-0.1, 2] },
    viewU: { x: [-0.1, 1.6], y: [-0.3, 15] },
    note: 'Sau khi đặt u = arctan t, tích phân thành ∫ 2ue^u du, tính tiếp bằng từng phần. Khoảng của u không vượt quá π/2 dù t lớn tới đâu.',
  },
  {
    id: 'cos-giam',
    label: '∫ sin t·cos²t dt (u giảm)',
    h: 'sin(x)*cos(x)^2',
    g: 'cos(x)',
    f: '-x^2',
    alpha: 0,
    beta: Math.PI / 2,
    betaMax: Math.PI,
    giaTri: 1 / 3,
    texH: '\\sin t\\cos^2 t',
    texF: '-u^2',
    texG: 'u = \\cos t',
    viewT: { x: [-0.1, 3.3], y: [-0.2, 0.5] },
    viewU: { x: [-1.2, 1.2], y: [-1.2, 0.2] },
    note: 'u = cos t giảm nên cận của u đi ngược (từ 1 xuống cos β): ∫₁^{cos β} (−u²) du = ∫_{cos β}^1 u² du > 0. Đừng tự đảo cận mà quên đổi dấu.',
  },
];

/* ---------------- Tổng Darboux, giá trị trung bình ---------------- */

export interface DoanDarboux {
  x0: number;
  x1: number;
  /** inf của f trên đoạn con */
  m: number;
  /** sup của f trên đoạn con */
  M: number;
}

export interface KetQuaDarboux {
  duoi: number;
  tren: number;
  hieu: number;
  doan: DoanDarboux[];
}

const PHI = (Math.sqrt(5) - 1) / 2;

/** Cực đại của g trên [lo; hi] bằng lát cắt vàng (g đơn đỉnh gần đó). */
function cucDaiVang(g: F, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  let c = b - PHI * (b - a);
  let d = a + PHI * (b - a);
  for (let k = 0; k < 80 && b - a > 1e-13; k++) {
    if (g(c) > g(d)) b = d;
    else a = c;
    c = b - PHI * (b - a);
    d = a + PHI * (b - a);
  }
  return g((a + b) / 2);
}

/** sup của g trên [a; b]: lấy mẫu dày (gồm hai đầu mút) rồi tinh chỉnh quanh điểm lớn nhất. */
function supTren(g: F, a: number, b: number, k = 64): number {
  let best = -Infinity;
  let iBest = 0;
  const xs: number[] = [];
  for (let i = 0; i <= k; i++) {
    const x = i === k ? b : a + ((b - a) * i) / k;
    xs.push(x);
    const v = g(x);
    if (v > best) {
      best = v;
      iBest = i;
    }
  }
  if (iBest > 0 && iBest < k) best = Math.max(best, cucDaiVang(g, xs[iBest - 1]!, xs[iBest + 1]!));
  return best;
}

/** Tổng Darboux dưới L(P) = Σ mᵢΔxᵢ và trên U(P) = Σ MᵢΔxᵢ với phân hoạch đều n đoạn. */
export function tongDarboux(f: F, a: number, b: number, n: number): KetQuaDarboux {
  const doan: DoanDarboux[] = [];
  let duoi = 0;
  let tren = 0;
  for (let i = 0; i < n; i++) {
    const x0 = a + ((b - a) * i) / n;
    const x1 = i === n - 1 ? b : a + ((b - a) * (i + 1)) / n;
    const M = supTren(f, x0, x1);
    const m = -supTren((x) => -f(x), x0, x1);
    doan.push({ x0, x1, m, M });
    duoi += m * (x1 - x0);
    tren += M * (x1 - x0);
  }
  return { duoi, tren, hieu: tren - duoi, doan };
}

/** Giá trị trung bình μ = (1/(b − a))∫ₐᵇ f và các điểm c ∈ (a; b) có f(c) = μ. */
export function giaTriTrungBinhTP(f: F, a: number, b: number, n = 400): { mu: number; c: number[] } {
  const mu = tichPhanSo(f, a, b) / (b - a);
  const g = (x: number) => f(x) - mu;
  const c: number[] = [];
  let xPrev = a;
  let gPrev = g(a);
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const gx = g(x);
    if (gx === 0 && i < n) c.push(x);
    else if (gPrev !== 0 && gPrev * gx < 0) {
      let lo = xPrev;
      let hi = x;
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (g(lo) * g(mid) <= 0) hi = mid;
        else lo = mid;
      }
      c.push((lo + hi) / 2);
    }
    xPrev = x;
    gPrev = gx;
  }
  return { mu, c };
}

export interface MauDarboux {
  id: string;
  label: string;
  f: string;
  a: number;
  b: number;
  /** giá trị đúng của ∫ₐᵇ f */
  tichPhan: number;
  view: Khung;
  note: string;
}

export const DARBOUX_MAU: MauDarboux[] = [
  {
    id: 'x2',
    label: 'x² trên [0; 2]',
    f: 'x^2',
    a: 0,
    b: 2,
    tichPhan: 8 / 3,
    view: { x: [-0.2, 2.2], y: [-0.4, 4.4] },
    note: 'Hàm tăng: mᵢ lấy ở đầu mút trái, Mᵢ ở đầu mút phải; U − L = (f(2) − f(0))·Δx = 8/n.',
  },
  {
    id: 'sin',
    label: 'sin x trên [0; π]',
    f: 'sin(x)',
    a: 0,
    b: Math.PI,
    tichPhan: 2,
    view: { x: [-0.2, 3.4], y: [-0.2, 1.2] },
    note: 'Hàm không đơn điệu: trên đoạn con chứa π/2, sup đạt ở bên trong đoạn chứ không ở đầu mút.',
  },
  {
    id: 'bac3',
    label: 'x³ − 2x trên [−1; 2]',
    f: 'x^3 - 2*x',
    a: -1,
    b: 2,
    tichPhan: 0.75,
    view: { x: [-1.2, 2.2], y: [-1.6, 4.4] },
    note: 'Phần dưới trục hoành cho mᵢ, Mᵢ âm: tổng Darboux cũng là tổng có dấu.',
  },
  {
    id: 'nhay',
    label: 'hàm bậc thang nhảy tại x = 1',
    f: 'x < 1 ? 0.5 : 1.5',
    a: 0,
    b: 2,
    tichPhan: 2,
    view: { x: [-0.2, 2.2], y: [-0.2, 1.8] },
    note: 'Gián đoạn tại x = 1 nhưng vẫn khả tích: chỉ đoạn con chứa điểm nhảy có Mᵢ − mᵢ = 1, nên U − L ≤ 2·Δx → 0.',
  },
];

/* ---------------- Hàm tích luỹ F(x) = ∫ₐˣ f ---------------- */

export interface MauTichLuy {
  id: string;
  label: string;
  f: string;
  /** nguyên hàm đúng (nếu là hàm sơ cấp) */
  F?: string;
  a: number;
  view: Khung;
  /** khung trục tung cho đồ thị F */
  yF: [number, number];
  note: string;
}

export const TICH_LUY_MAU: MauTichLuy[] = [
  {
    id: 'tuyen-tinh',
    label: 'f(t) = t − 1, a = 0',
    f: 'x - 1',
    F: 'x^2/2 - x',
    a: 0,
    view: { x: [-0.2, 3.2], y: [-1.3, 2.3] },
    yF: [-0.8, 1.8],
    note: 'F giảm khi f < 0 (diện tích âm cộng thêm) và tăng khi f > 0; F đạt cực tiểu đúng tại chỗ f đổi dấu.',
  },
  {
    id: 'sin',
    label: 'f(t) = sin t, a = 0',
    f: 'sin(x)',
    F: '-cos(x)',
    a: 0,
    view: { x: [-0.2, 6.5], y: [-1.3, 1.3] },
    yF: [-0.3, 2.3],
    note: 'F(x) = 1 − cos x: lớn nhất tại x = π, nơi diện tích dương đã cộng hết và phần âm bắt đầu trừ đi.',
  },
  {
    id: 'chuan',
    label: 'mật độ chuẩn φ(t), a = −4',
    f: 'exp(-x^2/2)/sqrt(2*pi)',
    a: -4,
    view: { x: [-4, 4], y: [-0.05, 0.45] },
    yF: [-0.05, 1.05],
    note: 'φ không có nguyên hàm sơ cấp, nhưng F(x) = ∫ φ vẫn tồn tại và F′ = φ: đó là hàm phân phối Φ(x) = P(X ≤ x) của biến chuẩn tắc (xấp xỉ, vì bắt đầu từ −4 thay cho −∞).',
  },
];

/** Bảng [x, F(x)] với F(x) = ∫ₐˣ f trên lưới đều n bước từ a tới b (cộng dồn Simpson từng bước). */
export function bangTichLuy(f: F, a: number, b: number, n = 400): [number, number][] {
  const out: [number, number][] = [[a, 0]];
  let s = 0;
  for (let i = 1; i <= n; i++) {
    const x0 = a + ((b - a) * (i - 1)) / n;
    const x1 = a + ((b - a) * i) / n;
    s += simpson(f, x0, x1, 8);
    out.push([x1, s]);
  }
  return out;
}

/* ---------------- Thể tích tròn xoay, độ dài cung ---------------- */

/** Tổng thể tích n đĩa (điểm giữa): Σ π f(ξᵢ)² Δx. */
export function tongDia(f: F, a: number, b: number, n: number): number {
  const dx = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const y = f(a + (i + 0.5) * dx);
    s += Math.PI * y * y * dx;
  }
  return s;
}

/** V = π ∫ₐᵇ f² (quay quanh Ox). */
export function theTichTronXoay(f: F, a: number, b: number): number {
  return Math.PI * tichPhanSo((x) => f(x) ** 2, a, b, 4000);
}

/** Độ dài đường gấp khúc nối n + 1 điểm chia đều trên đồ thị. */
export function doDaiGapKhuc(f: F, a: number, b: number, n: number): number {
  let s = 0;
  let xp = a;
  let yp = f(a);
  for (let i = 1; i <= n; i++) {
    const x = i === n ? b : a + ((b - a) * i) / n;
    const y = f(x);
    s += Math.hypot(x - xp, y - yp);
    xp = x;
    yp = y;
  }
  return s;
}

export interface MauTronXoay {
  id: string;
  label: string;
  loai: 'the-tich' | 'do-dai';
  f: string;
  a: number;
  b: number;
  chinhXac: number;
  /** cách viết giá trị đúng */
  nhan: string;
  view: Khung;
  note: string;
}

export const TRON_XOAY_MAU: MauTronXoay[] = [
  {
    id: 'can',
    label: 'Thể tích: quay y = √x, 0 ≤ x ≤ 4',
    loai: 'the-tich',
    f: 'sqrt(x)',
    a: 0,
    b: 4,
    chinhXac: 8 * Math.PI,
    nhan: '8π',
    view: { x: [-0.3, 4.3], y: [-2.4, 2.4] },
    note: 'Vật thể là một paraboloid. Ở đây f² = x tuyến tính nên tổng đĩa lấy điểm giữa đúng ngay với mọi n.',
  },
  {
    id: 'sin',
    label: 'Thể tích: quay y = sin x, 0 ≤ x ≤ π',
    loai: 'the-tich',
    f: 'sin(x)',
    a: 0,
    b: Math.PI,
    chinhXac: (Math.PI * Math.PI) / 2,
    nhan: 'π²/2',
    view: { x: [-0.2, 3.4], y: [-1.3, 1.3] },
    note: 'Mỗi lát là một đĩa bán kính f(ξᵢ), bề dày Δx. Tăng n: tổng thể tích các đĩa tiến về π∫₀^π sin²x dx = π²/2.',
  },
  {
    id: 'non',
    label: 'Thể tích: quay y = x/2, 0 ≤ x ≤ 2 (hình nón)',
    loai: 'the-tich',
    f: 'x/2',
    a: 0,
    b: 2,
    chinhXac: (2 * Math.PI) / 3,
    nhan: '2π/3',
    view: { x: [-0.2, 2.2], y: [-1.2, 1.2] },
    note: 'Hình nón bán kính đáy 1, chiều cao 2: công thức tích phân cho lại V = πr²h/3.',
  },
  {
    id: 'parabol',
    label: 'Độ dài: y = x², 0 ≤ x ≤ 1',
    loai: 'do-dai',
    f: 'x^2',
    a: 0,
    b: 1,
    chinhXac: (2 * Math.sqrt(5) + Math.asinh(2)) / 4,
    nhan: '(2√5 + ln(2 + √5))/4',
    view: { x: [-0.1, 1.1], y: [-0.1, 1.1] },
    note: 'Đường gấp khúc nội tiếp luôn ngắn hơn cung (bất đẳng thức tam giác); độ dài cung là giới hạn khi n → ∞.',
  },
  {
    id: 'mu32',
    label: 'Độ dài: y = x^(3/2), 0 ≤ x ≤ 4',
    loai: 'do-dai',
    f: 'x^1.5',
    a: 0,
    b: 4,
    chinhXac: (8 / 27) * (10 * Math.sqrt(10) - 1),
    nhan: '(8/27)(10√10 − 1)',
    view: { x: [-0.3, 4.3], y: [-0.5, 8.5] },
    note: 'Một trong ít đường cong có độ dài tính được bằng nguyên hàm sơ cấp: √(1 + (f′)²) = √(1 + 9x/4).',
  },
  {
    id: 'xich',
    label: 'Độ dài: dây xích y = cosh x, −1 ≤ x ≤ 1',
    loai: 'do-dai',
    f: 'cosh(x)',
    a: -1,
    b: 1,
    chinhXac: 2 * Math.sinh(1),
    nhan: '2 sinh 1',
    view: { x: [-1.2, 1.2], y: [0.8, 1.7] },
    note: 'Với y = cosh x, 1 + (y′)² = cosh²x nên độ dài là ∫ cosh x dx = 2 sinh 1.',
  },
];

/* ---------------- Tích phân suy rộng ---------------- */

export interface MauSuyRong {
  id: string;
  label: string;
  /** 1: cận vô hạn ∫ₐ^{+∞}; 2: hàm không bị chặn tại cận dưới ∫_{0⁺}^b */
  loai: 1 | 2;
  a: number;
  b: number;
  /** bỏ trống: họ 1/xᵖ với tham số p */
  f?: string;
  F?: string;
  gioiHan?: number;
  nhanGioiHan?: string;
  note: string;
}

export const SUY_RONG_MAU: MauSuyRong[] = [
  {
    id: 'p-loai-1',
    label: '∫ dx/xᵖ trên [1; +∞) (loại 1)',
    loai: 1,
    a: 1,
    b: Infinity,
    note: 'Hội tụ khi và chỉ khi p > 1. Với p = 1, diện tích tăng như ln b: chậm nhưng không bị chặn.',
  },
  {
    id: 'p-loai-2',
    label: '∫ dx/xᵖ trên (0; 1] (loại 2)',
    loai: 2,
    a: 0,
    b: 1,
    note: 'Ngược với loại 1: hội tụ khi và chỉ khi p < 1. Hàm càng "nhọn" ở 0 (p lớn) thì diện tích càng không bị chặn.',
  },
  {
    id: 'arctan',
    label: '∫ dx/(x² + 100) trên [0; +∞) (Thực chiến)',
    loai: 1,
    a: 0,
    b: Infinity,
    f: '1/(x^2+100)',
    F: 'atan(x/10)/10',
    gioiHan: Math.PI / 20,
    nhanGioiHan: 'π/20',
    note: 'Nguyên hàm (1/10)arctan(x/10) bị chặn, tiến về π/20 khi b → +∞.',
  },
  {
    id: 'mu',
    label: '∫ e^(−x) dx trên [0; +∞)',
    loai: 1,
    a: 0,
    b: Infinity,
    f: 'exp(-x)',
    F: '-exp(-x)',
    gioiHan: 1,
    nhanGioiHan: '1',
    note: 'Tổng diện tích bằng 1: e^(−x) là hàm mật độ của phân phối mũ với tham số 1.',
  },
  {
    id: 'ln',
    label: '∫ ln x dx trên (0; 1] (loại 2)',
    loai: 2,
    a: 0,
    b: 1,
    f: 'ln(x)',
    F: 'x*ln(x) - x',
    gioiHan: -1,
    nhanGioiHan: '−1',
    note: 'ln x → −∞ khi x → 0⁺ nhưng chậm hơn mọi 1/xᵖ (p > 0), nên tích phân vẫn hội tụ (về −1).',
  },
];

export interface KetQuaSuyRong {
  giaTri: number;
  hoiTu: boolean;
  gioiHan?: number;
}

/**
 * Giá trị tích phân tới cận hữu hạn: loại 1 là ∫ₐ^{can}, loại 2 là ∫_{can}^b.
 * Với họ 1/xᵖ dùng công thức đúng; với mẫu cố định dùng nguyên hàm F.
 */
export function giaTriSuyRong(m: MauSuyRong, can: number, p = 2, Fn?: F): KetQuaSuyRong {
  if (!m.f) {
    if (m.loai === 1) {
      const giaTri = p === 1 ? Math.log(can) : (can ** (1 - p) - 1) / (1 - p);
      return p > 1 ? { giaTri, hoiTu: true, gioiHan: 1 / (p - 1) } : { giaTri, hoiTu: false };
    }
    const giaTri = p === 1 ? -Math.log(can) : (1 - can ** (1 - p)) / (1 - p);
    return p < 1 ? { giaTri, hoiTu: true, gioiHan: 1 / (1 - p) } : { giaTri, hoiTu: false };
  }
  const nh = Fn ?? bienDich(m.F!);
  const giaTri = m.loai === 1 ? nh(can) - nh(m.a) : nh(m.b) - nh(can);
  return { giaTri, hoiTu: m.gioiHan !== undefined, gioiHan: m.gioiHan };
}

/** Biên dịch (có nhớ) biểu thức nguyên hàm khi không truyền hàm sẵn. */
const boNho = new Map<string, F>();
function bienDich(src: string): F {
  let f = boNho.get(src);
  if (!f) {
    f = compileFn(src);
    boNho.set(src, f);
  }
  return f;
}
