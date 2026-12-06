/**
 * Logic thuần cho minh hoạ chương 3 (giới hạn, liên tục) của Giải tích 1.
 * Kiểm tra trong tests/unit/giai-tich-1/gioi-han.test.ts.
 */
import { compile } from '../../../../lib/expr';

export interface CapVCB {
  id: string;
  label: string;
  /** α(x), β(x): hai vô cùng bé khi x → 0 (cú pháp src/lib/expr.ts) */
  alpha: string;
  beta: string;
  alphaTex: string;
  betaTex: string;
  /** lim α/β khi x → 0 */
  gioiHanTiSo: number;
  /** α ~ β (tỉ số → 1) */
  tuongDuong: boolean;
  note: string;
}

export const CAP_VCB: CapVCB[] = [
  { id: 'sin', label: 'sin x ~ x', alpha: 'sin(x)', beta: 'x', alphaTex: '\\sin x', betaTex: 'x', gioiHanTiSo: 1, tuongDuong: true, note: 'Giới hạn cơ bản sin x / x → 1: gần 0, đồ thị sin x gần như trùng đường y = x.' },
  { id: 'tan', label: 'tan x ~ x', alpha: 'tan(x)', beta: 'x', alphaTex: '\\tan x', betaTex: 'x', gioiHanTiSo: 1, tuongDuong: true, note: 'tan x / x = (sin x / x) · (1 / cos x) → 1 · 1.' },
  { id: '1-cos', label: '1 − cos x ~ x²/2', alpha: '1 - cos(x)', beta: 'x^2/2', alphaTex: '1-\\cos x', betaTex: '\\tfrac{x^2}{2}', gioiHanTiSo: 1, tuongDuong: true, note: '1 − cos x = 2 sin²(x/2) ~ 2 (x/2)² = x²/2: vô cùng bé bậc hai.' },
  { id: '1-cos-sai', label: '1 − cos x so với x² (sai)', alpha: '1 - cos(x)', beta: 'x^2', alphaTex: '1-\\cos x', betaTex: 'x^2', gioiHanTiSo: 0.5, tuongDuong: false, note: 'Cùng bậc (tỉ số → 1/2 ≠ 0) nhưng tỉ số không về 1: thay 1 − cos x bằng x² sẽ sai hệ số, đúng phải là x²/2.' },
  { id: 'ln', label: 'ln(1 + x) ~ x', alpha: 'ln(1 + x)', beta: 'x', alphaTex: '\\ln(1+x)', betaTex: 'x', gioiHanTiSo: 1, tuongDuong: true, note: 'Từ (1 + x)^(1/x) → e: ln(1 + x)/x = ln (1 + x)^(1/x) → ln e = 1.' },
  { id: 'exp', label: 'eˣ − 1 ~ x', alpha: 'exp(x) - 1', beta: 'x', alphaTex: 'e^x-1', betaTex: 'x', gioiHanTiSo: 1, tuongDuong: true, note: 'Đặt t = eˣ − 1 thì x = ln(1 + t) ~ t.' },
  { id: 'arctan', label: 'arctan x ~ x', alpha: 'atan(x)', beta: 'x', alphaTex: '\\arctan x', betaTex: 'x', gioiHanTiSo: 1, tuongDuong: true, note: 'Đặt t = arctan x thì x = tan t ~ t.' },
  { id: 'can', label: '√(1 + x) − 1 ~ x/2', alpha: 'sqrt(1 + x) - 1', beta: 'x/2', alphaTex: '\\sqrt{1+x}-1', betaTex: '\\tfrac{x}{2}', gioiHanTiSo: 1, tuongDuong: true, note: 'Trường hợp α = 1/2 của (1 + x)^α − 1 ~ αx.' },
  { id: 'tan-sin', label: 'tan x − sin x ~ x³/2 (cẩn thận với hiệu)', alpha: 'tan(x) - sin(x)', beta: 'x^3/2', alphaTex: '\\tan x-\\sin x', betaTex: '\\tfrac{x^3}{2}', gioiHanTiSo: 1, tuongDuong: true, note: 'Thay tan x ~ x và sin x ~ x trong hiệu sẽ được x − x = 0: SAI. Đúng: tan x − sin x = tan x (1 − cos x) ~ x · x²/2.' },
];

export interface HamGhepMau {
  id: string;
  label: string;
  /** điểm nối */
  a: number;
  /** biểu thức khi x < a và khi x > a, theo x và m */
  trai: string;
  phai: string;
  /** giá trị f(a), theo m (có thể dùng x = a) */
  taiA: string;
  tex: string;
  /** các m làm f liên tục tại a, hoặc 'moi-m' nếu liên tục với mọi m */
  mLienTuc: number[] | 'moi-m';
  /** các m làm f khả vi tại a */
  mKhaVi: number[];
  /** f'(a) khi khả vi */
  daoHam?: number;
  /** khung nhìn */
  view: { x: [number, number]; y: [number, number] };
  note: string;
}

export const HAM_GHEP_MAU: HamGhepMau[] = [
  {
    id: 'binh-phuong-3',
    label: '(x − 3)² nếu x ≥ 3; 2m + 1 nếu x < 3  (Thực chiến)',
    a: 3,
    trai: '2*m + 1',
    phai: '(x - 3)^2',
    taiA: '(x - 3)^2',
    tex: 'f(x)=\\begin{cases}(x-3)^2 & x\\ge 3\\\\ 2m+1 & x<3\\end{cases}',
    mLienTuc: [-0.5],
    mKhaVi: [-0.5],
    daoHam: 0,
    view: { x: [1, 5], y: [-2.5, 4] },
    note: 'Giới hạn phải bằng f(3) = 0; giới hạn trái bằng 2m + 1. Liên tục ⇔ 2m + 1 = 0 ⇔ m = −1/2. Khi đó hai nhánh đều có hệ số góc 0 tại 3, nên f′(3) = 0.',
  },
  {
    id: 'binh-phuong-2',
    label: '(x − 2)² nếu x ≥ 2; 2m nếu x < 2  (Thực chiến)',
    a: 2,
    trai: '2*m',
    phai: '(x - 2)^2',
    taiA: '(x - 2)^2',
    tex: 'f(x)=\\begin{cases}(x-2)^2 & x\\ge 2\\\\ 2m & x<2\\end{cases}',
    mLienTuc: [0],
    mKhaVi: [0],
    daoHam: 0,
    view: { x: [0, 4], y: [-2.5, 4] },
    note: 'Khả vi thì phải liên tục: 2m = 0 ⇔ m = 0. Khi m = 0, đạo hàm trái (của hằng 0) và đạo hàm phải (của (x − 2)²) đều bằng 0.',
  },
  {
    id: 'binh-phuong-5',
    label: '(x − 5)² nếu x ≥ 5; 3m + 1 nếu x < 5  (Thực chiến)',
    a: 5,
    trai: '3*m + 1',
    phai: '(x - 5)^2',
    taiA: '(x - 5)^2',
    tex: 'f(x)=\\begin{cases}(x-5)^2 & x\\ge 5\\\\ 3m+1 & x<5\\end{cases}',
    mLienTuc: [-1 / 3],
    mKhaVi: [-1 / 3],
    daoHam: 0,
    view: { x: [3, 7], y: [-3, 4] },
    note: 'Liên tục ⇔ 3m + 1 = 0 ⇔ m = −1/3, và khi đó f′(5) = 0.',
  },
  {
    id: 'binh-phuong-2x',
    label: '(2x − 1)² nếu x ≥ 1/2; m nếu x < 1/2  (Thực chiến)',
    a: 0.5,
    trai: 'm',
    phai: '(2*x - 1)^2',
    taiA: '(2*x - 1)^2',
    tex: 'f(x)=\\begin{cases}(2x-1)^2 & x\\ge \\tfrac12\\\\ m & x<\\tfrac12\\end{cases}',
    mLienTuc: [0],
    mKhaVi: [0],
    daoHam: 0,
    view: { x: [-1, 2], y: [-2.5, 4] },
    note: 'Liên tục ⇔ m = 0; khi đó f′(1/2) = 0.',
  },
  {
    id: 'ln-4x',
    label: 'ln(1 + 4x)/(2x) nếu x ≠ 0; m² + 2 nếu x = 0  (Thực chiến)',
    a: 0,
    trai: 'ln(1 + 4*x)/(2*x)',
    phai: 'ln(1 + 4*x)/(2*x)',
    taiA: 'm^2 + 2',
    tex: 'f(x)=\\begin{cases}\\dfrac{\\ln(1+4x)}{2x} & x\\ne 0\\\\ m^2+2 & x=0\\end{cases}',
    mLienTuc: [0],
    mKhaVi: [0],
    daoHam: -4,
    view: { x: [-0.24, 1], y: [-0.5, 5] },
    note: 'ln(1 + 4x) ~ 4x nên lim f = 2. Liên tục (và khả vi) ⇔ m² + 2 = 2 ⇔ m = 0. Khai triển ln(1 + 4x) = 4x − 8x² + o(x²) cho f′(0) = −4.',
  },
  {
    id: 'goc',
    label: 'x² nếu x ≥ 1; m(x − 1) + 1 nếu x < 1  (liên tục với mọi m)',
    a: 1,
    trai: 'm*(x - 1) + 1',
    phai: 'x^2',
    taiA: 'x^2',
    tex: 'f(x)=\\begin{cases}x^2 & x\\ge 1\\\\ m(x-1)+1 & x<1\\end{cases}',
    mLienTuc: 'moi-m',
    mKhaVi: [2],
    daoHam: 2,
    view: { x: [-1, 2.5], y: [-2, 5] },
    note: 'Hai nhánh luôn gặp nhau tại (1; 1) nên f liên tục với mọi m. Nhưng chỉ khi hệ số góc nhánh trái bằng đạo hàm của x² tại 1 (bằng 2) thì đồ thị mới "trơn": khả vi ⇔ m = 2. Liên tục chưa đủ để khả vi.',
  },
];

export interface KetQuaHamGhep {
  gioiHanTrai: number;
  gioiHanPhai: number;
  giaTri: number;
  lienTuc: boolean;
  daoHamTrai: number;
  daoHamPhai: number;
  khaVi: boolean;
}

const gan = (u: number, v: number, tol: number) => Math.abs(u - v) <= tol * Math.max(1, Math.abs(u), Math.abs(v));

/**
 * Ước lượng bằng số giới hạn một phía, f(a), đạo hàm một phía (ngoại suy Richardson)
 * và kết luận liên tục / khả vi tại điểm nối.
 */
export function danhGiaHamGhep(H: HamGhepMau, m: number): KetQuaHamGhep {
  const cT = compile(H.trai, ['x', 'm']);
  const cP = compile(H.phai, ['x', 'm']);
  const cA = compile(H.taiA, ['x', 'm']);
  const fT = (x: number) => cT({ x, m });
  const fP = (x: number) => cP({ x, m });
  const a = H.a;
  const giaTri = cA({ x: a, m });
  const h = 1e-5;
  const gioiHanTrai = 2 * fT(a - h / 2) - fT(a - h);
  const gioiHanPhai = 2 * fP(a + h / 2) - fP(a + h);
  const lienTuc = gan(gioiHanTrai, gioiHanPhai, 1e-6) && gan(gioiHanTrai, giaTri, 1e-6);
  const k = 1e-4;
  const DT = (s: number) => (giaTri - fT(a - s)) / s;
  const DP = (s: number) => (fP(a + s) - giaTri) / s;
  const daoHamTrai = lienTuc ? 2 * DT(k / 2) - DT(k) : NaN;
  const daoHamPhai = lienTuc ? 2 * DP(k / 2) - DP(k) : NaN;
  const khaVi = lienTuc && gan(daoHamTrai, daoHamPhai, 1e-4);
  return { gioiHanTrai, gioiHanPhai, giaTri, lienTuc, daoHamTrai, daoHamPhai, khaVi };
}

/**
 * Phương pháp chia đôi: dãy đoạn lồng nhau [aₖ, bₖ] chứa nghiệm của f (f liên tục,
 * f(a)·f(b) < 0). Trả về n + 1 đoạn (đoạn ban đầu và n bước), dừng sớm nếu trúng nghiệm.
 */
export function chiaDoi(f: (x: number) => number, a: number, b: number, n: number): { a: number; b: number }[] {
  if (f(a) * f(b) > 0) throw new Error('f(a) và f(b) cùng dấu: không bảo đảm có nghiệm trong đoạn');
  const out = [{ a, b }];
  // Nghiệm nằm ngay ở đầu mút: giữ nó (nếu không, bước chọn nửa đoạn sẽ bỏ mất đầu mút này).
  if (f(a) === 0) return [...out, { a, b: a }];
  if (f(b) === 0) return [...out, { a: b, b }];
  for (let i = 0; i < n; i++) {
    const c = (a + b) / 2;
    const fc = f(c);
    if (fc === 0) {
      out.push({ a: c, b: c });
      break;
    }
    if (f(a) * fc < 0) b = c;
    else a = c;
    out.push({ a, b });
  }
  return out;
}

export interface ChiaDoiMau {
  id: string;
  label: string;
  f: string;
  a: number;
  b: number;
  /** nghiệm đúng (để so sánh) */
  nghiem: number;
  note: string;
}

export const CHIA_DOI_MAU: ChiaDoiMau[] = [
  { id: 'can-2', label: 'x² − 2 trên [1; 2]', f: 'x^2 - 2', a: 1, b: 2, nghiem: Math.SQRT2, note: 'Nghiệm dương là √2 ≈ 1,414214. Mỗi bước, độ dài đoạn chứa nghiệm giảm một nửa.' },
  { id: 'cos', label: 'cos x − x trên [0; 1]', f: 'cos(x) - x', a: 0, b: 1, nghiem: 0.7390851332151607, note: 'Phương trình cos x = x không giải được bằng công thức, nhưng định lý giá trị trung gian bảo đảm có nghiệm trong (0; 1).' },
  { id: 'bac-3', label: 'x³ − x − 1 trên [1; 2]', f: 'x^3 - x - 1', a: 1, b: 2, nghiem: 1.3247179572447458, note: 'f(1) = −1 < 0 < 5 = f(2). Nghiệm là "số dẻo" ≈ 1,324718.' },
  { id: 'bac-4', label: '4x⁴ + 5x − 3 trên [0; 1] (Thực chiến, m = 0)', f: '4*x^4 + 5*x - 3', a: 0, b: 1, nghiem: 0.5346376009253879, note: 'f(0) = −3 < 0 < 6 = f(1). Với m bất kỳ, hệ số (m⁴ + 2)² > 0 vẫn giữ f(0) = −3 < 0 < f(1).' },
  { id: 'exp', label: 'eˣ − 3 trên [0; 2]', f: 'exp(x) - 3', a: 0, b: 2, nghiem: Math.log(3), note: 'Nghiệm là ln 3 ≈ 1,098612.' },
];
