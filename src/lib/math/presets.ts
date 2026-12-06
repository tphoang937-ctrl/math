/**
 * Các ví dụ dựng sẵn cho minh hoạ. Mọi giá trị giới hạn / đạo hàm / tích phân
 * ghi ở đây đều được kiểm tra bằng số trong tests/unit/presets.test.ts.
 * Khi thêm ví dụ mới: ghi đúng giá trị chính xác và để test xác nhận.
 */
import type { Mat2 } from './linalg';

export type View = { x: [number, number]; y: [number, number] };

/** Giá trị giới hạn một phía: số thực, ±∞, không tồn tại, hoặc phía đó nằm ngoài miền xác định. */
export type LimitValue = number | '+inf' | '-inf' | 'khong-ton-tai' | 'ngoai-mien';

export interface LimitPreset {
  id: string;
  label: string;
  /** biểu thức theo x, cú pháp của src/lib/expr.ts */
  expr: string;
  /** dạng LaTeX để hiển thị */
  tex: string;
  a: number;
  left: LimitValue;
  right: LimitValue;
  view: View;
  samples?: number;
  note: string;
}

export const LIMIT_PRESETS: LimitPreset[] = [
  {
    id: 'lo-hong',
    label: '(x² − 1)/(x − 1) tại x = 1',
    expr: '(x^2 - 1)/(x - 1)',
    tex: '\\dfrac{x^2-1}{x-1}',
    a: 1,
    left: 2,
    right: 2,
    view: { x: [-1, 3], y: [-0.5, 4.5] },
    note: 'f không xác định tại 1 nhưng giới hạn vẫn tồn tại và bằng 2: giới hạn không quan tâm tới f(a).',
  },
  {
    id: 'sinx-x',
    label: 'sin(x)/x tại x = 0',
    expr: 'sin(x)/x',
    tex: '\\dfrac{\\sin x}{x}',
    a: 0,
    left: 1,
    right: 1,
    view: { x: [-8, 8], y: [-0.6, 1.6] },
    note: 'Giới hạn cơ bản: lim sin x / x = 1 khi x → 0.',
  },
  {
    id: 'nhay',
    label: 'Hàm bậc thang tại x = 1',
    expr: 'x < 1 ? x : x + 1',
    tex: 'f(x)=\\begin{cases} x & x<1\\\\ x+1 & x\\ge 1\\end{cases}',
    a: 1,
    left: 1,
    right: 2,
    view: { x: [-1, 3], y: [-1, 4] },
    note: 'Giới hạn trái bằng 1, giới hạn phải bằng 2, khác nhau nên không có giới hạn tại 1 (dù f(1) = 2 xác định).',
  },
  {
    id: 'dau',
    label: '|x|/x tại x = 0',
    expr: 'abs(x)/x',
    tex: '\\dfrac{|x|}{x}',
    a: 0,
    left: -1,
    right: 1,
    view: { x: [-3, 3], y: [-2, 2] },
    note: 'Bên trái hàm bằng −1, bên phải bằng 1: hai giới hạn một phía khác nhau.',
  },
  {
    id: 'dao-dong',
    label: 'sin(1/x) tại x = 0',
    expr: 'sin(1/x)',
    tex: '\\sin\\dfrac{1}{x}',
    a: 0,
    left: 'khong-ton-tai',
    right: 'khong-ton-tai',
    view: { x: [-1, 1], y: [-1.5, 1.5] },
    samples: 4000,
    note: 'Dao động ngày càng nhanh giữa −1 và 1: không có giới hạn kể cả một phía.',
  },
  {
    id: 'vo-cuc',
    label: '1/x² tại x = 0',
    expr: '1/x^2',
    tex: '\\dfrac{1}{x^2}',
    a: 0,
    left: '+inf',
    right: '+inf',
    view: { x: [-3, 3], y: [-1, 10] },
    note: 'f(x) lớn vô hạn: ta viết lim = +∞ (giới hạn vô cực), không có giới hạn hữu hạn.',
  },
  {
    id: 'can',
    label: '√x tại x = 0',
    expr: 'sqrt(x)',
    tex: '\\sqrt{x}',
    a: 0,
    left: 'ngoai-mien',
    right: 0,
    view: { x: [-1, 3], y: [-0.5, 2] },
    note: 'Hàm chỉ xác định khi x ≥ 0 nên chỉ xét được giới hạn phải: lim x→0⁺ √x = 0.',
  },
];

export interface EpsDeltaPreset {
  id: string;
  label: string;
  expr: string;
  a: number;
  /** giới hạn đúng (nếu tồn tại); null nếu không tồn tại */
  L: number | null;
  /** giá trị L đề nghị thử khi giới hạn không tồn tại */
  Ltry: number;
  view: View;
  /** δ lớn nhất chính xác theo ε, nếu có công thức (để kiểm tra) */
  exactDelta?: (eps: number) => number;
  note: string;
}

export const EPS_DELTA_PRESETS: EpsDeltaPreset[] = [
  {
    id: 'tuyen-tinh',
    label: '2x + 1 tại x = 1 (L = 3)',
    expr: '2*x + 1',
    a: 1,
    L: 3,
    Ltry: 3,
    view: { x: [-1, 3], y: [-1, 7] },
    exactDelta: (eps) => eps / 2,
    note: '|f(x) − 3| = 2|x − 1| nên δ = ε/2 là lớn nhất có thể.',
  },
  {
    id: 'binh-phuong',
    label: 'x² tại x = 2 (L = 4)',
    expr: 'x^2',
    a: 2,
    L: 4,
    Ltry: 4,
    view: { x: [0, 4], y: [-1, 10] },
    exactDelta: (eps) => Math.sqrt(4 + eps) - 2,
    note: 'Đồ thị dốc hơn ở bên phải nên bên phải quyết định δ: δ_max = √(4 + ε) − 2.',
  },
  {
    id: 'lo-hong',
    label: '(x² − 1)/(x − 1) tại x = 1 (L = 2)',
    expr: '(x^2 - 1)/(x - 1)',
    a: 1,
    L: 2,
    Ltry: 2,
    view: { x: [-1, 3], y: [-0.5, 4.5] },
    exactDelta: (eps) => eps,
    note: 'Với x ≠ 1, f(x) = x + 1 nên |f(x) − 2| = |x − 1|: chọn δ = ε.',
  },
  {
    id: 'sinx-x',
    label: 'sin(x)/x tại x = 0 (L = 1)',
    expr: 'sin(x)/x',
    a: 0,
    L: 1,
    Ltry: 1,
    view: { x: [-6, 6], y: [-0.6, 1.6] },
    note: 'Không có công thức δ gọn; minh hoạ tìm δ bằng số.',
  },
  {
    id: 'nhay',
    label: 'Hàm bậc thang tại x = 1 (không có giới hạn)',
    expr: 'x < 1 ? x : x + 1',
    a: 1,
    L: null,
    Ltry: 1.5,
    view: { x: [-1, 3], y: [-1, 4] },
    note: 'Với ε ≤ 1/2, dù chọn L nào và δ nhỏ đến đâu, đồ thị vẫn thoát khỏi dải ε ở một phía.',
  },
];

export interface SequencePreset {
  id: string;
  label: string;
  /** biểu thức theo n */
  expr: string;
  tex: string;
  /** giới hạn đúng; null nếu dãy phân kỳ */
  L: number | null;
  Ltry: number;
  /** N nhỏ nhất chính xác theo ε nếu có công thức (để kiểm tra) */
  exactN?: (eps: number) => number;
  note: string;
}

export const SEQUENCE_PRESETS: SequencePreset[] = [
  {
    id: 'mot-chia-n',
    label: 'aₙ = 1/n',
    expr: '1/n',
    tex: 'a_n=\\dfrac1n',
    L: 0,
    Ltry: 0,
    exactN: (eps) => Math.floor(1 / eps) + 1,
    note: '|aₙ − 0| = 1/n < ε ⇔ n > 1/ε, nên N = ⌊1/ε⌋ + 1.',
  },
  {
    id: 'dan-dau',
    label: 'aₙ = (−1)ⁿ/n',
    expr: '(-1)^n/n',
    tex: 'a_n=\\dfrac{(-1)^n}{n}',
    L: 0,
    Ltry: 0,
    exactN: (eps) => Math.floor(1 / eps) + 1,
    note: 'Các số hạng nhảy hai bên 0 nhưng khoảng cách tới 0 vẫn là 1/n.',
  },
  {
    id: 'n-chia-n1',
    label: 'aₙ = n/(n + 1)',
    expr: 'n/(n + 1)',
    tex: 'a_n=\\dfrac{n}{n+1}',
    L: 1,
    Ltry: 1,
    exactN: (eps) => Math.max(1, Math.floor(1 / eps - 1) + 1),
    note: '|aₙ − 1| = 1/(n + 1) < ε ⇔ n > 1/ε − 1.',
  },
  {
    id: 'so-e',
    label: 'aₙ = (1 + 1/n)ⁿ',
    expr: '(1 + 1/n)^n',
    tex: 'a_n=\\left(1+\\dfrac1n\\right)^n',
    L: Math.E,
    Ltry: Math.E,
    note: 'Dãy tăng và hội tụ về số e ≈ 2,718, nhưng chậm: sai số cỡ e/(2n).',
  },
  {
    id: 'sin-n-chia-n',
    label: 'aₙ = sin(n)/n',
    expr: 'sin(n)/n',
    tex: 'a_n=\\dfrac{\\sin n}{n}',
    L: 0,
    Ltry: 0,
    note: '|sin n / n| ≤ 1/n: kẹp giữa −1/n và 1/n.',
  },
  {
    id: 'phan-ky',
    label: 'aₙ = (−1)ⁿ (phân kỳ)',
    expr: '(-1)^n',
    tex: 'a_n=(-1)^n',
    L: null,
    Ltry: 1,
    note: 'Với ε ≤ 1 không có N nào: các số hạng lẻ luôn bằng −1, cách mọi L ứng viên ít nhất 1 ở một phía.',
  },
];

export interface DerivativePreset {
  id: string;
  label: string;
  expr: string;
  /** đạo hàm chính xác (biểu thức theo x); null nếu tồn tại điểm không khả vi đáng chú ý */
  dexpr: string;
  /** các điểm không khả vi (trong miền) */
  nonDiff?: number[];
  domain?: [number, number];
  x0: number;
  view: View;
  note: string;
}

export const DERIVATIVE_PRESETS: DerivativePreset[] = [
  {
    id: 'x2',
    label: 'f(x) = x²',
    expr: 'x^2',
    dexpr: '2*x',
    x0: 1,
    view: { x: [-2, 3], y: [-1, 6] },
    note: "f'(x) = 2x.",
  },
  {
    id: 'x3',
    label: 'f(x) = x³ − 3x',
    expr: 'x^3 - 3*x',
    dexpr: '3*x^2 - 3',
    x0: 0.5,
    view: { x: [-2.5, 2.5], y: [-4, 4] },
    note: "f'(x) = 3x² − 3 bằng 0 tại x = ±1: tiếp tuyến nằm ngang.",
  },
  {
    id: 'sin',
    label: 'f(x) = sin x',
    expr: 'sin(x)',
    dexpr: 'cos(x)',
    x0: 1,
    view: { x: [-4, 4], y: [-2, 2] },
    note: "f'(x) = cos x.",
  },
  {
    id: 'exp',
    label: 'f(x) = eˣ',
    expr: 'exp(x)',
    dexpr: 'exp(x)',
    x0: 0,
    view: { x: [-3, 2], y: [-1, 6] },
    note: 'Đạo hàm của eˣ bằng chính nó.',
  },
  {
    id: 'abs',
    label: 'f(x) = |x|',
    expr: 'abs(x)',
    dexpr: 'sign(x)',
    nonDiff: [0],
    x0: 0,
    view: { x: [-3, 3], y: [-1, 3] },
    note: 'Tại 0, cát tuyến bên phải có hệ số góc 1, bên trái −1: không có đạo hàm.',
  },
];

export interface IntegralPreset {
  id: string;
  label: string;
  expr: string;
  tex: string;
  a: number;
  b: number;
  /** giá trị chính xác của tích phân */
  exact: number;
  exactTex: string;
  view: View;
}

export const INTEGRAL_PRESETS: IntegralPreset[] = [
  {
    id: 'x2',
    label: '∫₀² x² dx',
    expr: 'x^2',
    tex: '\\int_0^2 x^2\\,dx',
    a: 0,
    b: 2,
    exact: 8 / 3,
    exactTex: '\\tfrac{8}{3}',
    view: { x: [-0.5, 2.5], y: [-0.5, 4.5] },
  },
  {
    id: 'sin',
    label: '∫₀^π sin x dx',
    expr: 'sin(x)',
    tex: '\\int_0^{\\pi} \\sin x\\,dx',
    a: 0,
    b: Math.PI,
    exact: 2,
    exactTex: '2',
    view: { x: [-0.5, 3.6], y: [-0.4, 1.4] },
  },
  {
    id: 'exp',
    label: '∫₀¹ eˣ dx',
    expr: 'exp(x)',
    tex: '\\int_0^1 e^x\\,dx',
    a: 0,
    b: 1,
    exact: Math.E - 1,
    exactTex: 'e-1',
    view: { x: [-0.3, 1.3], y: [-0.3, 3] },
  },
  {
    id: 'bac3',
    label: '∫₋₁² (x³ − 2x) dx (có phần âm)',
    expr: 'x^3 - 2*x',
    tex: '\\int_{-1}^{2} (x^3-2x)\\,dx',
    a: -1,
    b: 2,
    exact: 0.75,
    exactTex: '\\tfrac34',
    view: { x: [-1.5, 2.5], y: [-2, 4.5] },
  },
  {
    id: 'nua-tron',
    label: '∫₋₁¹ √(1 − x²) dx (nửa hình tròn)',
    expr: 'sqrt(1 - x^2)',
    tex: '\\int_{-1}^{1} \\sqrt{1-x^2}\\,dx',
    a: -1,
    b: 1,
    exact: Math.PI / 2,
    exactTex: '\\tfrac{\\pi}{2}',
    view: { x: [-1.4, 1.4], y: [-0.3, 1.3] },
  },
];

export interface MatrixPreset {
  id: string;
  label: string;
  m: Mat2;
}

const c30 = Math.cos(Math.PI / 6);
const s30 = Math.sin(Math.PI / 6);

export const MATRIX_PRESETS: MatrixPreset[] = [
  { id: 'dong-nhat', label: 'Đồng nhất', m: [1, 0, 0, 1] },
  { id: 'quay-90', label: 'Quay 90°', m: [0, -1, 1, 0] },
  { id: 'quay-30', label: 'Quay 30°', m: [c30, -s30, s30, c30] },
  { id: 'truot', label: 'Trượt ngang', m: [1, 1, 0, 1] },
  { id: 'co-gian', label: 'Co giãn theo trục', m: [2, 0, 0, 0.5] },
  { id: 'doi-xung', label: 'Đối xứng qua Ox', m: [1, 0, 0, -1] },
  { id: 'chieu', label: 'Chiếu lên Ox (suy biến)', m: [1, 0, 0, 0] },
  { id: 'doi-xung-2-1', label: '[[2, 1], [1, 2]] (có trị riêng 3 và 1)', m: [2, 1, 1, 2] },
];
