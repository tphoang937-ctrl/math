/**
 * Logic minh hoạ chương 5 của Giải tích 2 (phần phẳng): trường vectơ 2D, div và rot bằng sai phân,
 * quỹ đạo hạt (Runge–Kutta 4), tích phân đường loại một và loại hai, công tích luỹ,
 * tích phân kép trên vài miền chuẩn và công thức Green (dạng lưu số và dạng thông lượng).
 *
 * Quy ước: rot của trường phẳng F = (P, Q) là số Q_x − P_y (thành phần z của rot của (P, Q, 0)).
 */
import { compile } from '../../../../lib/expr';
import type { Diem2, Ham2 } from './mat-cong';

export type Truong2 = (x: number, y: number) => Diem2;

/** Đường cong tham số r(t), t ∈ [t₀; t₁]; hướng của đường là hướng t tăng. */
export interface DuongCong {
  r: (t: number) => Diem2;
  t: Diem2;
}

export type Mien =
  | { loai: 'tron'; tam: Diem2; R: number }
  | { loai: 'chu-nhat'; x: Diem2; y: Diem2 }
  | { loai: 'elip'; tam: Diem2; a: number; b: number };

/** Biên dịch hai chuỗi biểu thức P(x, y), Q(x, y) thành trường vectơ; giá trị không hữu hạn thành NaN. */
export function bienDichTruong2(P: string, Q: string): Truong2 {
  const p = compile(P, ['x', 'y']);
  const q = compile(Q, ['x', 'y']);
  const chuan = (v: number) => (Number.isFinite(v) ? v : NaN);
  return (x, y) => [chuan(p({ x, y })), chuan(q({ x, y }))];
}

/** div F = P_x + Q_y (sai phân trung tâm). */
export function divSo(F: Truong2, [x, y]: Diem2, h = 1e-5): number {
  return (F(x + h, y)[0] - F(x - h, y)[0]) / (2 * h) + (F(x, y + h)[1] - F(x, y - h)[1]) / (2 * h);
}

/** rot F = Q_x − P_y (sai phân trung tâm). */
export function rotSo(F: Truong2, [x, y]: Diem2, h = 1e-5): number {
  return (F(x + h, y)[1] - F(x - h, y)[1]) / (2 * h) - (F(x, y + h)[0] - F(x, y - h)[0]) / (2 * h);
}

/** Một bước Runge–Kutta 4 của phương trình r' = F(r). */
export function buocRK4(F: Truong2, [x, y]: Diem2, h: number): Diem2 {
  const k1 = F(x, y);
  const k2 = F(x + (h / 2) * k1[0], y + (h / 2) * k1[1]);
  const k3 = F(x + (h / 2) * k2[0], y + (h / 2) * k2[1]);
  const k4 = F(x + h * k3[0], y + h * k3[1]);
  return [x + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
}

/**
 * Quỹ đạo của hạt thả tại p₀ trôi theo trường: tối đa n bước, bước thời gian h.
 * Có `khung` thì dừng ngay sau điểm đầu tiên ra khỏi khung; gặp giá trị không xác định cũng dừng.
 */
export function quyDao(F: Truong2, p0: Diem2, h: number, n: number, khung?: [Diem2, Diem2]): Diem2[] {
  const pts: Diem2[] = [p0];
  let p = p0;
  for (let i = 0; i < n; i++) {
    const q = buocRK4(F, p, h);
    if (!q.every(Number.isFinite)) break;
    pts.push(q);
    p = q;
    if (khung && (q[0] < khung[0][0] || q[0] > khung[0][1] || q[1] < khung[1][0] || q[1] > khung[1][1])) break;
  }
  return pts;
}

/**
 * Tổng theo dây cung: Σ g(trung điểm dây, vectơ dây) trên n đoạn đều của [a; b].
 * Sai số O(h²); hàm `tichPhanCung` khử bậc này bằng ngoại suy Richardson (sai số O(h⁴)).
 * Không cần đạo hàm của r nên dùng được cho đường gấp khúc (góc nằm ở mốc chia).
 */
function tongDay(r: (t: number) => Diem2, a: number, b: number, n: number, g: (m: Diem2, d: Diem2) => number): number {
  let s = 0;
  let p = r(a);
  for (let i = 1; i <= n; i++) {
    const q = r(a + ((b - a) * i) / n);
    s += g([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [q[0] - p[0], q[1] - p[1]]);
    p = q;
  }
  return s;
}

function tichPhanCung(r: (t: number) => Diem2, a: number, b: number, n: number, g: (m: Diem2, d: Diem2) => number): number {
  return (4 * tongDay(r, a, b, 2 * n, g) - tongDay(r, a, b, n, g)) / 3;
}

/** ∫_C f ds (tích phân đường loại một, không phụ thuộc hướng). */
export function tichPhanDuongLoai1(f: Ham2, C: DuongCong, n = 2000): number {
  return tichPhanCung(C.r, C.t[0], C.t[1], n, (m, d) => f(m[0], m[1]) * Math.hypot(d[0], d[1]));
}

/** ∫_C P dx + Q dy = ∫_C F · dr (tích phân đường loại hai, theo hướng t tăng). */
export function tichPhanDuongLoai2(F: Truong2, C: DuongCong, n = 2000): number {
  return tichPhanCung(C.r, C.t[0], C.t[1], n, (m, d) => {
    const v = F(m[0], m[1]);
    return v[0] * d[0] + v[1] * d[1];
  });
}

/** ∮_C F · n ds = ∮_C P dy − Q dx (thông lượng qua đường cong, n là pháp tuyến bên phải hướng đi). */
export function thongLuongQuaDuong(F: Truong2, C: DuongCong, n = 2000): number {
  return tichPhanCung(C.r, C.t[0], C.t[1], n, (m, d) => {
    const v = F(m[0], m[1]);
    return v[0] * d[1] - v[1] * d[0];
  });
}

/** Công tích luỹ W(tᵢ) = ∫ từ t₀ tới tᵢ của F · dr tại n + 1 mốc đều (dùng cho hoạt ảnh hạt chạy dọc đường). */
export function congTichLuy(F: Truong2, C: DuongCong, n = 200): { t: number[]; W: number[] } {
  const [a, b] = C.t;
  const t = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const W = [0];
  const g = (m: Diem2, d: Diem2) => {
    const v = F(m[0], m[1]);
    return v[0] * d[0] + v[1] * d[1];
  };
  for (let i = 1; i <= n; i++) W.push(W[i - 1]! + tichPhanCung(C.r, t[i - 1]!, t[i]!, 6, g));
  return { t, W };
}

// Gauss–Legendre 3 điểm trên [−1; 1]
const GL_X = [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];
const GL_W = [5 / 9, 8 / 9, 5 / 9];

/** Tích phân một biến trên [a; b] bằng Gauss–Legendre 3 điểm trên n ô (dùng chung cho tích phân kép, bội ba). */
export function tichPhanGL(g: (s: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * h;
    for (let k = 0; k < 3; k++) s += GL_W[k]! * g(c + (GL_X[k]! * h) / 2);
  }
  return (s * h) / 2;
}

/**
 * ∬_D g dA trên miền chuẩn: hình tròn và elip qua toạ độ cực (suy rộng), hình chữ nhật qua lặp.
 * Theo góc dùng tổng đều (chính xác rất cao với hàm tuần hoàn), theo bán kính dùng Gauss–Legendre.
 */
export function tichPhanKep(g: Ham2, mien: Mien, n = 60): number {
  if (mien.loai === 'chu-nhat') {
    const [a, b] = mien.x;
    const [c, d] = mien.y;
    return tichPhanGL((x) => tichPhanGL((y) => g(x, y), c, d, n), a, b, n);
  }
  const [x0, y0] = mien.tam;
  const [A, B] = mien.loai === 'tron' ? [mien.R, mien.R] : [mien.a, mien.b];
  const m = 4 * n;
  let s = 0;
  for (let j = 0; j < m; j++) {
    const th = ((j + 0.5) * 2 * Math.PI) / m;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    s += tichPhanGL((rho) => g(x0 + A * rho * c, y0 + B * rho * sn) * A * B * rho, 0, 1, n);
  }
  return (s * 2 * Math.PI) / m;
}

/** Biên của miền, định hướng dương (miền nằm bên trái khi đi dọc biên, tức ngược chiều kim đồng hồ). */
export function bienMien(mien: Mien): DuongCong {
  if (mien.loai === 'tron') {
    const { tam, R } = mien;
    return { r: (t) => [tam[0] + R * Math.cos(t), tam[1] + R * Math.sin(t)], t: [0, 2 * Math.PI] };
  }
  if (mien.loai === 'elip') {
    const { tam, a, b } = mien;
    return { r: (t) => [tam[0] + a * Math.cos(t), tam[1] + b * Math.sin(t)], t: [0, 2 * Math.PI] };
  }
  const [x0, x1] = mien.x;
  const [y0, y1] = mien.y;
  const dinh: Diem2[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ];
  return {
    r: (t) => {
      const k = Math.min(3, Math.max(0, Math.floor(t)));
      const s = t - k;
      const p = dinh[k]!;
      const q = dinh[k + 1]!;
      return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
    },
    t: [0, 4],
  };
}

export interface KetQuaGreen {
  /** ∮_{∂D} P dx + Q dy */
  luuSo: number;
  /** ∬_D (Q_x − P_y) dA */
  rotKep: number;
  /** ∮_{∂D} F · n ds */
  thongLuong: number;
  /** ∬_D div F dA */
  divKep: number;
  /** hai vế của dạng lưu số bằng nhau (sai khác trong mức sai số tính toán) */
  khopLuuSo: boolean;
  /** hai vế của dạng thông lượng bằng nhau */
  khopThongLuong: boolean;
  /** trường không xác định hoặc hai vế lệch nhau rõ rệt ở một trong hai dạng: giả thiết của công thức Green bị vi phạm trong miền */
  chuaDiemKyDi: boolean;
}

/** Tính hai vế của công thức Green (dạng lưu số và dạng thông lượng) trên miền chọn. */
export function kiemGreen(F: Truong2, mien: Mien, n = 60): KetQuaGreen {
  const C = bienMien(mien);
  const luuSo = tichPhanDuongLoai2(F, C);
  const thongLuong = thongLuongQuaDuong(F, C);
  const rotKep = tichPhanKep((x, y) => rotSo(F, [x, y]), mien, n);
  const divKep = tichPhanKep((x, y) => divSo(F, [x, y]), mien, n);
  // tâm/điểm giữa miền bị bỏ qua bởi lưới Gauss nên kiểm thêm trực tiếp
  const giua: Diem2 = mien.loai === 'chu-nhat' ? [(mien.x[0] + mien.x[1]) / 2, (mien.y[0] + mien.y[1]) / 2] : mien.tam;
  const khongXacDinh = !F(giua[0], giua[1]).every(Number.isFinite);
  const lech = (u: number, v: number) => Math.abs(u - v) > 1e-3 * (1 + Math.abs(u) + Math.abs(v));
  const khopLuuSo = !lech(luuSo, rotKep);
  const khopThongLuong = !lech(thongLuong, divKep);
  return { luuSo, rotKep, thongLuong, divKep, khopLuuSo, khopThongLuong, chuaDiemKyDi: khongXacDinh || !khopLuuSo || !khopThongLuong };
}

export interface TruongMau {
  id: string;
  ten: string;
  P: string;
  Q: string;
  /** một câu nhận xét hiện dưới minh hoạ */
  ghiChu: string;
}

export const TRUONG_MAU: TruongMau[] = [
  { id: 'quay', ten: 'Quay: (−y, x)', P: '-y', Q: 'x', ghiChu: 'Mọi hạt quay quanh gốc; div = 0 (không nguồn), rot = 2 ở mọi nơi.' },
  { id: 'nguon', ten: 'Nguồn: (x, y)', P: 'x', Q: 'y', ghiChu: 'Hạt toả ra từ gốc; div = 2 ở mọi nơi, rot = 0.' },
  { id: 'yen', ten: 'Yên ngựa: (x, −y)', P: 'x', Q: '-y', ghiChu: 'Hạt bị kéo dọc Ox, ép dọc Oy; div = 0, rot = 0, là trường gradient của (x² − y²)/2.' },
  { id: 'cat', ten: 'Dòng trượt: (y, 0)', P: 'y', Q: '0', ghiChu: 'Mọi hạt đi theo phương ngang nhưng nhanh chậm theo độ cao: rot = −1 dù các đường dòng thẳng.' },
  { id: 'gradient', ten: 'Gradient của xy: (y, x)', P: 'y', Q: 'x', ghiChu: 'Trường thế: rot = 0, công chỉ phụ thuộc hai đầu mút.' },
  {
    id: 'xoay-diem',
    ten: 'Xoáy điểm: (−y, x)/(x² + y²)',
    P: '-y/(x^2+y^2)',
    Q: 'x/(x^2+y^2)',
    ghiChu: 'rot = 0 ở mọi điểm khác gốc, nhưng quay quanh gốc một vòng vẫn được lưu số 2π: trường không xác định tại gốc.',
  },
  { id: 'xoay-tat', ten: 'Xoáy tắt dần: (−y, x)·e^(−(x²+y²)/2)', P: '-y*exp(-(x^2+y^2)/2)', Q: 'x*exp(-(x^2+y^2)/2)', ghiChu: 'Xoáy mạnh gần gốc, yếu dần ra xa; rot đổi dấu trên đường tròn r = √2.' },
];

export interface DuongMau extends DuongCong {
  id: string;
  ten: string;
  kin: boolean;
}

export const DUONG_MAU: DuongMau[] = [
  { id: 'doan', ten: 'Đoạn thẳng từ (−2; −1) tới (2; 1)', r: (t) => [-2 + 4 * t, -1 + 2 * t], t: [0, 1], kin: false },
  { id: 'parabol', ten: 'Parabol y = x²/2 − 1 từ x = −2 tới x = 2', r: (t) => [t, (t * t) / 2 - 1], t: [-2, 2], kin: false },
  { id: 'nua-tren', ten: 'Nửa trên đường tròn r = 2, từ (2; 0) tới (−2; 0)', r: (t) => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, Math.PI], kin: false },
  { id: 'nua-duoi', ten: 'Nửa dưới đường tròn r = 2, từ (2; 0) tới (−2; 0)', r: (t) => [2 * Math.cos(t), -2 * Math.sin(t)], t: [0, Math.PI], kin: false },
  { id: 'tron', ten: 'Đường tròn r = 2 (ngược chiều kim đồng hồ)', r: (t) => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, 2 * Math.PI], kin: true },
  { id: 'tron-lech', ten: 'Đường tròn tâm (1,5; 0), r = 1 (không bao gốc)', r: (t) => [1.5 + Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], kin: true },
];

export interface MuiTen {
  /** gốc (tâm ô) */
  p: Diem2;
  /** ngọn, đã co để mũi tên dài nhất bằng 0,8 cỡ ô */
  q: Diem2;
  doLon: number;
}

/** Lưới n × n mũi tên của trường (đặt ở tâm ô), độ dài tỉ lệ với độ lớn; bỏ điểm trường không xác định. */
export function luoiMuiTen(F: Truong2, xr: Diem2, yr: Diem2, n: number): MuiTen[] {
  const hx = (xr[1] - xr[0]) / n;
  const hy = (yr[1] - yr[0]) / n;
  const tho: { p: Diem2; v: Diem2; d: number }[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const p: Diem2 = [xr[0] + (i + 0.5) * hx, yr[0] + (j + 0.5) * hy];
      const v = F(p[0], p[1]);
      if (v.every(Number.isFinite)) tho.push({ p, v, d: Math.hypot(v[0], v[1]) });
    }
  const max = Math.max(1e-12, ...tho.map((m) => m.d));
  const k = (0.8 * Math.min(hx, hy)) / max;
  return tho.map(({ p, v, d }) => ({ p, q: [p[0] + k * v[0], p[1] + k * v[1]], doLon: d }));
}

export interface LuoiGiaTri {
  o: { x: Diem2; y: Diem2; v: number }[];
  maxAbs: number;
}

/** Chia khung thành n × n ô, mỗi ô mang giá trị g tại tâm (để tô màu div hoặc rot). */
export function luoiGiaTri(g: Ham2, xr: Diem2, yr: Diem2, n: number): LuoiGiaTri {
  const hx = (xr[1] - xr[0]) / n;
  const hy = (yr[1] - yr[0]) / n;
  const o: LuoiGiaTri['o'] = [];
  let maxAbs = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x: Diem2 = [xr[0] + i * hx, xr[0] + (i + 1) * hx];
      const y: Diem2 = [yr[0] + j * hy, yr[0] + (j + 1) * hy];
      const v = g((x[0] + x[1]) / 2, (y[0] + y[1]) / 2);
      if (!Number.isFinite(v)) continue;
      o.push({ x, y, v });
      maxAbs = Math.max(maxAbs, Math.abs(v));
    }
  return { o, maxAbs };
}
