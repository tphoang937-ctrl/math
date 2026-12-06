/** Dữ liệu mẫu cho minh hoạ chương 2: hàm hợp dọc đường cong, đường cong ẩn F(x, y) = 0. */
import type { Diem2 } from './mat-cong';

export interface MauDayChuyen {
  id: string;
  ten: string;
  f: string;
  /** mô tả đường cong */
  duong: string;
  r: (t: number) => Diem2;
  r1: (t: number) => Diem2;
  t: Diem2;
  khung: Diem2;
}

export const MAU_DAY_CHUYEN: MauDayChuyen[] = [
  {
    id: 'xy-tron',
    ten: 'z = xy, x = cos t, y = sin t',
    f: 'x*y',
    duong: 'đường tròn đơn vị',
    r: (t) => [Math.cos(t), Math.sin(t)],
    r1: (t) => [-Math.sin(t), Math.cos(t)],
    t: [0, 2 * Math.PI],
    khung: [-1.6, 1.6],
  },
  {
    id: 'gauss-elip',
    ten: 'z = e^(−x² − y²), x = 1,5 cos t, y = 0,8 sin t',
    f: 'exp(-x^2 - y^2)',
    duong: 'elip',
    r: (t) => [1.5 * Math.cos(t), 0.8 * Math.sin(t)],
    r1: (t) => [-1.5 * Math.sin(t), 0.8 * Math.cos(t)],
    t: [0, 2 * Math.PI],
    khung: [-2, 2],
  },
  {
    id: 'paraboloid-thang',
    ten: 'z = x² + 2y², x = t, y = 1 − t',
    f: 'x^2 + 2*y^2',
    duong: 'đường thẳng',
    r: (t) => [t, 1 - t],
    r1: () => [1, -1],
    t: [-1, 2],
    khung: [-2, 2],
  },
];

export interface MauHamAn {
  id: string;
  ten: string;
  F: string;
  khung: Diem2;
  diem: Diem2;
  ghiChu: string;
}

export const MAU_HAM_AN: MauHamAn[] = [
  {
    id: 'tron',
    ten: 'x² + y² − 1 = 0',
    F: 'x^2 + y^2 - 1',
    khung: [-1.6, 1.6],
    diem: [0.6, 0.8],
    ghiChu: 'Hai điểm (±1; 0) có F_y = 0: quanh đó đường tròn không là đồ thị của một hàm y = y(x) (mỗi x cho hai y).',
  },
  {
    id: 'la-descartes',
    ten: 'x³ + y³ − 3xy = 0 (lá Descartes)',
    F: 'x^3 + y^3 - 3*x*y',
    khung: [-2.5, 2.5],
    diem: [1.5, 1.5],
    ghiChu: 'Tại gốc cả F_x và F_y bằng 0: đường cong tự cắt, không giải được biến nào theo biến kia.',
  },
  {
    id: 'elip-xoay',
    ten: 'x² + xy + y² − 3 = 0',
    F: 'x^2 + x*y + y^2 - 3',
    khung: [-2.6, 2.6],
    diem: [1, 1],
    ghiChu: 'Elip bị xoay; F_y = x + 2y = 0 tại hai điểm có tiếp tuyến thẳng đứng.',
  },
  {
    id: 'bac-ba',
    ten: 'y³ + y − x = 0',
    F: 'y^3 + y - x',
    khung: [-3, 3],
    diem: [2, 1],
    ghiChu: 'F_y = 3y² + 1 > 0 ở mọi nơi: đường cong là đồ thị của một hàm y = y(x) trên toàn trục, dù không có công thức gọn.',
  },
];
