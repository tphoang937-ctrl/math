/** Các cặp hàm – hàm ngược mẫu cho minh hoạ HamNguoc. Kiểm tra trong tests/unit/giai-tich-1/day-so.test.ts. */
export interface HamNguocMau {
  id: string;
  label: string;
  /** f theo x (cú pháp src/lib/expr.ts) */
  f: string;
  /** hàm ngược g theo x */
  g: string;
  fTex: string;
  gTex: string;
  /** miền thu hẹp để f đơn ánh (đoạn hoặc khoảng; đầu mút có thể không thuộc miền) */
  mien: [number, number];
  /** miền vẽ f "đầy đủ" (để thấy f không đơn ánh trên đó) */
  mienDayDu: [number, number];
  view: { x: [number, number]; y: [number, number] };
  note: string;
}

const PI = Math.PI;

export const HAM_NGUOC_MAU: HamNguocMau[] = [
  {
    id: 'sin',
    label: 'sin x trên [−π/2, π/2] → arcsin x',
    f: 'sin(x)',
    g: 'asin(x)',
    fTex: '\\sin x',
    gTex: '\\arcsin x',
    mien: [-PI / 2, PI / 2],
    mienDayDu: [-2 * PI, 2 * PI],
    view: { x: [-3.5, 3.5], y: [-2.2, 2.2] },
    note: 'sin không đơn ánh trên ℝ (mỗi giá trị lặp lại vô số lần). Thu hẹp về [−π/2, π/2] thì sin tăng ngặt, có hàm ngược arcsin: [−1, 1] → [−π/2, π/2].',
  },
  {
    id: 'cos',
    label: 'cos x trên [0, π] → arccos x',
    f: 'cos(x)',
    g: 'acos(x)',
    fTex: '\\cos x',
    gTex: '\\arccos x',
    mien: [0, PI],
    mienDayDu: [-2 * PI, 2 * PI],
    view: { x: [-2, 3.8], y: [-1.6, 3.5] },
    note: 'cos giảm ngặt trên [0, π] nên có hàm ngược arccos: [−1, 1] → [0, π]. Chú ý miền giá trị của arccos là [0, π], không phải [−π/2, π/2].',
  },
  {
    id: 'tan',
    label: 'tan x trên (−π/2, π/2) → arctan x',
    f: 'tan(x)',
    g: 'atan(x)',
    fTex: '\\tan x',
    gTex: '\\arctan x',
    mien: [-PI / 2, PI / 2],
    mienDayDu: [-PI / 2 - PI, PI / 2 + PI],
    view: { x: [-4, 4], y: [-4, 4] },
    note: 'tan tăng ngặt trên (−π/2, π/2) và nhận mọi giá trị thực, nên arctan xác định trên cả ℝ, nhận giá trị trong (−π/2, π/2): hai tiệm cận ngang y = ±π/2.',
  },
  {
    id: 'exp',
    label: 'eˣ trên ℝ → ln x',
    f: 'exp(x)',
    g: 'ln(x)',
    fTex: 'e^x',
    gTex: '\\ln x',
    mien: [-3, 2],
    mienDayDu: [-3, 2],
    view: { x: [-3, 5], y: [-3, 5] },
    note: 'eˣ tăng ngặt trên cả ℝ nên không cần thu hẹp miền. Hàm ngược ln chỉ xác định khi x > 0, vì eˣ chỉ nhận giá trị dương.',
  },
  {
    id: 'binh-phuong',
    label: 'x² trên [0, +∞) → √x',
    f: 'x^2',
    g: 'sqrt(x)',
    fTex: 'x^2',
    gTex: '\\sqrt{x}',
    mien: [0, 2],
    mienDayDu: [-2, 2],
    view: { x: [-2.2, 4.2], y: [-1, 4.2] },
    note: 'x² không đơn ánh trên ℝ vì (−x)² = x². Chọn nửa x ≥ 0 thì được hàm ngược √x; chọn nửa x ≤ 0 thì hàm ngược là −√x.',
  },
];
