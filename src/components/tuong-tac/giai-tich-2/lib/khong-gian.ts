/**
 * Logic cho minh hoạ "tập mở, tập đóng" trong R² (Giải tích 2, chương 1).
 * Mỗi tập mẫu cho biết: điểm có thuộc tập không và khoảng cách Euclid từ điểm tới biên của tập
 * (tính chính xác bằng công thức, không lấy mẫu).
 */
export type Diem = [number, number];
export type LoaiDiem = 'trong' | 'bien' | 'ngoai';

/** Một đoạn biên để vẽ: liền nét nếu thuộc tập, nét đứt nếu không thuộc tập. */
export type HinhBien =
  | { kieu: 'tron'; tam: Diem; r: number; thuoc: boolean }
  | { kieu: 'doan'; a: Diem; b: Diem; thuoc: boolean }
  | { kieu: 'diem'; p: Diem; thuoc: boolean };

export interface TapMau {
  id: string;
  ten: string;
  /** công thức hiển thị (văn bản thường) */
  congThuc: string;
  thuoc: (p: Diem) => boolean;
  /** khoảng cách từ p tới biên của tập */
  khoangCachBien: (p: Diem) => number;
  /** điểm trên biên gần p nhất */
  chieuBien: (p: Diem) => Diem;
  mo: boolean;
  dong: boolean;
  biChan: boolean;
  /** vùng tô: đa giác xấp xỉ (cắt theo khung nhìn) */
  vung: Diem[];
  bien: HinhBien[];
  ghiChu: string;
}

export const khoangCach = (a: Diem, b: Diem) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const vongTron = (r: number, n = 96): Diem[] =>
  Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)] as Diem);

/** Điểm trên đường tròn tâm O bán kính r gần p nhất (p = O thì lấy (r, 0)). */
function chieuTron(p: Diem, r: number): Diem {
  const d = Math.hypot(p[0], p[1]);
  return d === 0 ? [r, 0] : [(r * p[0]) / d, (r * p[1]) / d];
}

/** Điểm trên biên hình chữ nhật [a, b] × [c, d] gần p nhất. */
function chieuChuNhat(p: Diem, a: number, b: number, c: number, d: number): Diem {
  const [x, y] = p;
  if (x > a && x < b && y > c && y < d) {
    const k = [x - a, b - x, y - c, d - y];
    const m = Math.min(...k);
    if (m === k[0]) return [a, y];
    if (m === k[1]) return [b, y];
    if (m === k[2]) return [x, c];
    return [x, d];
  }
  return [Math.min(Math.max(x, a), b), Math.min(Math.max(y, c), d)];
}

/** Khoảng cách từ p tới biên hình chữ nhật [a, b] × [c, d]. */
function kcBienChuNhat(p: Diem, a: number, b: number, c: number, d: number): number {
  const [x, y] = p;
  if (x >= a && x <= b && y >= c && y <= d) return Math.min(x - a, b - x, y - c, d - y);
  return Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - y, 0, y - d));
}

export const TAP_MAU: TapMau[] = [
  {
    id: 'tron-mo',
    ten: 'Hình tròn mở',
    congThuc: 'x² + y² < 4',
    thuoc: ([x, y]) => x * x + y * y < 4,
    khoangCachBien: (p) => Math.abs(2 - Math.hypot(p[0], p[1])),
    chieuBien: (p) => chieuTron(p, 2),
    mo: true,
    dong: false,
    biChan: true,
    vung: vongTron(2),
    bien: [{ kieu: 'tron', tam: [0, 0], r: 2, thuoc: false }],
    ghiChu: 'Mọi điểm của tập đều là điểm trong: tập mở. Đường tròn biên không thuộc tập nên tập không đóng.',
  },
  {
    id: 'tron-dong',
    ten: 'Hình tròn đóng',
    congThuc: 'x² + y² ≤ 4',
    thuoc: ([x, y]) => x * x + y * y <= 4,
    khoangCachBien: (p) => Math.abs(2 - Math.hypot(p[0], p[1])),
    chieuBien: (p) => chieuTron(p, 2),
    mo: false,
    dong: true,
    biChan: true,
    vung: vongTron(2),
    bien: [{ kieu: 'tron', tam: [0, 0], r: 2, thuoc: true }],
    ghiChu: 'Tập chứa toàn bộ biên: tập đóng. Điểm trên đường tròn thuộc tập nhưng không phải điểm trong, nên tập không mở.',
  },
  {
    id: 'tron-bo-tam',
    ten: 'Hình tròn mở bỏ tâm',
    congThuc: '0 < x² + y² < 4',
    thuoc: ([x, y]) => x * x + y * y > 0 && x * x + y * y < 4,
    khoangCachBien: (p) => {
      const r = Math.hypot(p[0], p[1]);
      return Math.min(Math.abs(2 - r), r);
    },
    chieuBien: (p) => (Math.hypot(p[0], p[1]) < 1 ? [0, 0] : chieuTron(p, 2)),
    mo: true,
    dong: false,
    biChan: true,
    vung: vongTron(2),
    bien: [
      { kieu: 'tron', tam: [0, 0], r: 2, thuoc: false },
      { kieu: 'diem', p: [0, 0], thuoc: false },
    ],
    ghiChu: 'Gốc toạ độ không thuộc tập nhưng là điểm biên (và là điểm tụ): mọi hình tròn quanh gốc đều chứa điểm của tập.',
  },
  {
    id: 'chu-nhat-nua-mo',
    ten: 'Hình chữ nhật nửa mở',
    congThuc: '−2 < x ≤ 2, −1 ≤ y < 1',
    thuoc: ([x, y]) => x > -2 && x <= 2 && y >= -1 && y < 1,
    khoangCachBien: (p) => kcBienChuNhat(p, -2, 2, -1, 1),
    chieuBien: (p) => chieuChuNhat(p, -2, 2, -1, 1),
    mo: false,
    dong: false,
    biChan: true,
    vung: [
      [-2, -1],
      [2, -1],
      [2, 1],
      [-2, 1],
    ],
    bien: [
      { kieu: 'doan', a: [2, -1], b: [2, 1], thuoc: true },
      { kieu: 'doan', a: [-2, -1], b: [2, -1], thuoc: true },
      { kieu: 'doan', a: [-2, -1], b: [-2, 1], thuoc: false },
      { kieu: 'doan', a: [-2, 1], b: [2, 1], thuoc: false },
    ],
    ghiChu: 'Tập chứa một phần biên (cạnh phải, cạnh dưới) nhưng không chứa phần còn lại: không mở cũng không đóng.',
  },
  {
    id: 'nua-mat-phang',
    ten: 'Nửa mặt phẳng đóng',
    congThuc: 'y ≥ x',
    thuoc: ([x, y]) => y >= x,
    khoangCachBien: ([x, y]) => Math.abs(y - x) / Math.SQRT2,
    chieuBien: ([x, y]) => [(x + y) / 2, (x + y) / 2],
    mo: false,
    dong: true,
    biChan: false,
    vung: [
      [-10, -10],
      [10, 10],
      [-10, 10],
    ],
    bien: [{ kieu: 'doan', a: [-10, -10], b: [10, 10], thuoc: true }],
    ghiChu: 'Tập đóng nhưng không bị chặn, nên không compact.',
  },
];

/** Sai số coi như "nằm trên biên". */
const TOL = 1e-9;

export function phanLoaiDiem(tap: TapMau, p: Diem, tol = TOL): LoaiDiem {
  if (tap.khoangCachBien(p) <= tol) return 'bien';
  return tap.thuoc(p) ? 'trong' : 'ngoai';
}

/** Quả cầu mở B(p, r) có nằm trọn trong tập không (các tập mẫu đều đủ "đơn giản" để điều kiện r ≤ d(p, biên) là chính xác). */
export function quaCauNamTrong(tap: TapMau, p: Diem, r: number): boolean {
  return phanLoaiDiem(tap, p) === 'trong' && r <= tap.khoangCachBien(p) + TOL;
}

/**
 * Kéo bằng chuột không bao giờ đặt điểm đúng lên biên. Điểm cách biên dưới `nguong` được đưa hẳn lên biên,
 * để lời kết luận "là điểm biên" luôn đúng (không gọi một điểm trong sát biên là điểm biên).
 */
export function hutVeBien(tap: TapMau, p: Diem, nguong: number): Diem {
  return tap.khoangCachBien(p) < nguong ? tap.chieuBien(p) : p;
}
