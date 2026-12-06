/**
 * Logic cho minh hoạ "giới hạn theo các đường khác nhau" (Giải tích 2, chương 1).
 */
import type { Ham2, Diem2 } from './mat-cong';
import { fmt } from '../../../../lib/math/format';

export interface DuongTien {
  id: string;
  ten: string;
  /** điểm trên đường ứng với tham số t (t → 0 thì điểm → gốc) */
  diem: (k: number, t: number) => Diem2;
  /** tên cụ thể với hệ số k, ví dụ "đường thẳng y = −2x" */
  ten_k: (k: number) => string;
}

/** Hệ số k nhân với một biểu thức: 1·x → x, −1·x → −x, 0·x → 0. */
const heSo = (k: number, bien: string) => (k === 0 ? '0' : k === 1 ? bien : k === -1 ? `−${bien}` : `${fmt(k, 2)}${bien}`);

export const DUONG_TIEN: DuongTien[] = [
  { id: 'thang', ten: 'đường thẳng y = kx', diem: (k, t) => [t, k * t], ten_k: (k) => `đường thẳng y = ${heSo(k, 'x')}` },
  { id: 'parabol', ten: 'parabol y = kx²', diem: (k, t) => [t, k * t * t], ten_k: (k) => `parabol y = ${heSo(k, 'x²')}` },
  { id: 'parabol-ngang', ten: 'parabol x = ky²', diem: (k, t) => [k * t * t, t], ten_k: (k) => `parabol x = ${heSo(k, 'y²')}` },
];

export interface HamGioiHan {
  id: string;
  ten: string;
  bieuThuc: string;
  /** giới hạn đúng tại gốc, null nếu không tồn tại */
  gioiHan: number | null;
  /** khoảng cao độ để vẽ */
  z: Diem2;
  ghiChu: string;
}

export const HAM_GIOI_HAN: HamGioiHan[] = [
  {
    id: '2xy',
    ten: 'f = 2xy/(x² + y²)',
    bieuThuc: '2*x*y/(x^2 + y^2)',
    gioiHan: null,
    z: [-1, 1],
    ghiChu: 'Dọc y = kx, f luôn bằng 2k/(1 + k²): mỗi hướng một giá trị khác nhau, nên giới hạn không tồn tại.',
  },
  {
    id: 'xy2',
    ten: 'f = xy²/(x² + y⁴)',
    bieuThuc: 'x*y^2/(x^2 + y^4)',
    gioiHan: null,
    z: [-0.5, 0.5],
    ghiChu: 'Dọc mọi đường thẳng qua gốc f → 0, nhưng dọc parabol x = y² thì f = 1/2. Thử hết các đường thẳng vẫn chưa đủ.',
  },
  {
    id: 'x2y',
    ten: 'f = x²y/(x² + y²)',
    bieuThuc: 'x^2*y/(x^2 + y^2)',
    gioiHan: 0,
    z: [-1, 1],
    ghiChu: 'Mọi đường đều cho 0, và thật vậy |f| ≤ |y| → 0. Nhưng chỉ thử đường không chứng minh được điều này: cần đánh giá kẹp.',
  },
  {
    id: 'sin',
    ten: 'f = sin(x² + y²)/(x² + y²)',
    bieuThuc: 'sin(x^2 + y^2)/(x^2 + y^2)',
    gioiHan: 1,
    z: [0, 1.2],
    ghiChu: 'f chỉ phụ thuộc r² = x² + y²; đặt u = r² → 0 đưa về giới hạn một biến sin u / u → 1.',
  },
];

export const tenDuong = (d: DuongTien, k: number) => d.ten_k(k);

export const diemTrenDuong = (d: DuongTien, k: number, t: number): Diem2 => d.diem(k, t);

/** Ước lượng giới hạn của f dọc đường (t → 0 từ hai phía). NaN nếu hai phía khác nhau hoặc không xác định. */
export function gioiHanDocDuong(f: Ham2, d: DuongTien, k: number, t = 1e-6): number {
  const a = f(...d.diem(k, t));
  const b = f(...d.diem(k, -t));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  if (Math.abs(a - b) > 1e-3) return NaN;
  return (a + b) / 2;
}

/** Từ các giá trị giới hạn dọc các đường đã thử: khác nhau thì kết luận không tồn tại, ngược lại chưa kết luận được. */
export function ketLuanGioiHan(giaTri: number[], tol = 1e-6): 'khong-ton-tai' | 'chua-ket-luan' {
  const v = giaTri.filter(Number.isFinite);
  if (v.length < 2) return 'chua-ket-luan';
  return Math.max(...v) - Math.min(...v) > tol ? 'khong-ton-tai' : 'chua-ket-luan';
}
