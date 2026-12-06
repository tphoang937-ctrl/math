/**
 * Logic thuần cho minh hoạ chương 1–2 (Giải tích 1): chặn trên/dưới, sup/inf,
 * tính đơn điệu, dãy truy hồi và mạng nhện. Kiểm tra trong
 * tests/unit/giai-tich-1/day-so.test.ts.
 */

/** n số hạng đầu a₁, …, aₙ. */
export function soHang(a: (n: number) => number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => a(i + 1));
}

export const laChanTren = (v: number[], M: number) => v.every((x) => x <= M);
export const laChanDuoi = (v: number[], m: number) => v.every((x) => x >= m);

/** Chỉ số n (đếm từ 1) đầu tiên có aₙ > M; null nếu không có. */
export function phanTuVuot(v: number[], M: number): number | null {
  const i = v.findIndex((x) => x > M);
  return i < 0 ? null : i + 1;
}

/** Chỉ số n (đếm từ 1) đầu tiên có aₙ < m; null nếu không có. */
export function phanTuDuoi(v: number[], m: number): number | null {
  const i = v.findIndex((x) => x < m);
  return i < 0 ? null : i + 1;
}

/**
 * Chỉ số n ≥ 1 đầu tiên mà điều kiện dk(aₙ) đúng, tìm tới nMax; null nếu không có.
 * Dùng để chỉ ra số hạng vượt một ngưỡng kể cả khi nó nằm ngoài phần đã vẽ.
 */
export function timChiSo(a: (n: number) => number, dk: (x: number) => boolean, nMax = 100_000): number | null {
  for (let n = 1; n <= nMax; n++) if (dk(a(n))) return n;
  return null;
}

export type KieuDonDieu = 'tang-ngat' | 'tang' | 'giam-ngat' | 'giam' | 'khong-don-dieu';

/**
 * Xét đơn điệu của dãy hữu hạn v (v[0] = a₁). Nếu không đơn điệu, `viPham` là
 * chỉ số n đầu tiên mà aₙ₊₁ − aₙ trái dấu với một hiệu trước đó.
 */
export function xetDonDieu(v: number[]): { kieu: KieuDonDieu; viPham?: number } {
  let len = false;
  let xuong = false;
  let bang = false;
  for (let i = 0; i + 1 < v.length; i++) {
    const d = v[i + 1]! - v[i]!;
    if (d > 0) len = true;
    else if (d < 0) xuong = true;
    else bang = true;
    if (len && xuong) return { kieu: 'khong-don-dieu', viPham: i + 1 };
  }
  if (xuong) return { kieu: bang ? 'giam' : 'giam-ngat' };
  return { kieu: bang || !len ? 'tang' : 'tang-ngat' };
}

/** x₀, x₁ = g(x₀), …, xₙ. */
export function lap(g: (x: number) => number, x0: number, n: number): number[] {
  const xs = [x0];
  for (let i = 0; i < n; i++) xs.push(g(xs[i]!));
  return xs;
}

/** Đường gấp khúc mạng nhện: (x₀,0) → (x₀,x₁) → (x₁,x₁) → (x₁,x₂) → … */
export function mangNhen(g: (x: number) => number, x0: number, n: number): [number, number][] {
  const xs = lap(g, x0, n);
  const pts: [number, number][] = [[x0, 0]];
  for (let i = 0; i < n; i++) {
    pts.push([xs[i]!, xs[i + 1]!]);
    pts.push([xs[i + 1]!, xs[i + 1]!]);
  }
  return pts;
}

export interface DayMau {
  id: string;
  label: string;
  /** biểu thức theo n (viết dạng ổn định số, có thể khác dạng hiển thị) */
  expr: string;
  tex: string;
  sup: number;
  inf: number;
  max: number | null;
  min: number | null;
  /** nhãn hiển thị của các giá trị trên */
  nhan: { sup: string; inf: string; max: string; min: string };
  donDieu: KieuDonDieu;
  /** số số hạng dùng khi kiểm tra bằng số (tránh tràn/thiếu số dấu phẩy động) */
  nKiem?: number;
  note: string;
}

export const DAY_MAU: DayMau[] = [
  {
    id: 'n-chia-n1',
    label: 'n/(n + 1)',
    expr: 'n/(n + 1)',
    tex: '\\dfrac{n}{n+1}',
    sup: 1,
    inf: 0.5,
    max: null,
    min: 0.5,
    nhan: { sup: '1', inf: '1/2', max: 'không có', min: '1/2' },
    donDieu: 'tang-ngat',
    note: 'Dãy tăng: số hạng đầu là nhỏ nhất. Mọi aₙ < 1 và aₙ tiến sát 1, nên sup = 1 nhưng không đạt được: không có max.',
  },
  {
    id: 'mu-2',
    label: '2ⁿ/(2ⁿ + 5)  (Thực chiến)',
    expr: '1/(1 + 5*2^(-n))',
    tex: '\\dfrac{2^n}{2^n+5}',
    sup: 1,
    inf: 2 / 7,
    max: null,
    min: 2 / 7,
    nhan: { sup: '1', inf: '2/7', max: 'không có', min: '2/7' },
    donDieu: 'tang-ngat',
    nKiem: 40,
    note: 'aₙ = 1 − 5/(2ⁿ + 5) tăng ngặt, bị chặn trên bởi 1 và tiến về 1: sup = 1, không có max; min = inf = a₁ = 2/7.',
  },
  {
    id: 'e-mu',
    label: 'eⁿ/(2eⁿ + 1)  (Thực chiến)',
    expr: '1/(2 + exp(-n))',
    tex: '\\dfrac{e^n}{2e^n+1}',
    sup: 0.5,
    inf: Math.E / (2 * Math.E + 1),
    max: null,
    min: Math.E / (2 * Math.E + 1),
    nhan: { sup: '1/2', inf: 'e/(2e + 1)', max: 'không có', min: 'e/(2e + 1)' },
    donDieu: 'tang-ngat',
    nKiem: 30,
    note: 'Chia tử và mẫu cho eⁿ: aₙ = 1/(2 + e⁻ⁿ). Mẫu giảm nên dãy tăng, tiến về 1/2 mà không đạt.',
  },
  {
    id: 'e-ln-4mu',
    label: '(eⁿ + ln n)/4ⁿ  (Thực chiến)',
    expr: '(e/4)^n + ln(n)/4^n',
    tex: '\\dfrac{e^n+\\ln n}{4^n}',
    sup: Math.E / 4,
    inf: 0,
    max: Math.E / 4,
    min: null,
    nhan: { sup: 'e/4', inf: '0', max: 'e/4', min: 'không có' },
    donDieu: 'giam-ngat',
    nKiem: 300,
    note: 'Dãy giảm ngặt và dương, tiến về 0: max = sup = x₁ = e/4, inf = 0 nhưng không có min.',
  },
  {
    id: 'dan-dau-1-n',
    label: '(−1)ⁿ/n',
    expr: '(-1)^n/n',
    tex: '\\dfrac{(-1)^n}{n}',
    sup: 0.5,
    inf: -1,
    max: 0.5,
    min: -1,
    nhan: { sup: '1/2', inf: '−1', max: '1/2 (n = 2)', min: '−1 (n = 1)' },
    donDieu: 'khong-don-dieu',
    note: 'Không đơn điệu. Số hạng chẵn dương lớn nhất là a₂ = 1/2, số hạng lẻ âm nhỏ nhất là a₁ = −1: cả sup và inf đều đạt được.',
  },
  {
    id: 'dan-dau-cong',
    label: '(−1)ⁿ + 1/n',
    expr: '(-1)^n + 1/n',
    tex: '(-1)^n+\\dfrac1n',
    sup: 1.5,
    inf: -1,
    max: 1.5,
    min: null,
    nhan: { sup: '3/2', inf: '−1', max: '3/2 (n = 2)', min: 'không có' },
    donDieu: 'khong-don-dieu',
    note: 'Số hạng lẻ −1 + 1/n > −1 và tiến về −1: inf = −1 không đạt. Số hạng chẵn 1 + 1/n lớn nhất tại n = 2: max = 3/2.',
  },
];

export interface DayTruyHoiMau {
  id: string;
  label: string;
  /** hàm lặp g theo x: xₙ₊₁ = g(xₙ) */
  g: string;
  x0: number;
  gioiHan: number;
  donDieu: KieuDonDieu;
  view: { x: [number, number]; y: [number, number] };
  note: string;
}

export const DAY_TRUY_HOI_MAU: DayTruyHoiMau[] = [
  {
    id: 'can-2',
    label: 'xₙ₊₁ = √(2 + xₙ), x₀ = 0',
    g: 'sqrt(2 + x)',
    x0: 0,
    gioiHan: 2,
    donDieu: 'tang-ngat',
    view: { x: [-0.5, 3], y: [-0.5, 3] },
    note: 'Đồ thị g nằm trên đường y = x khi x < 2: mỗi bước dãy tăng, nhưng không vượt qua 2. Tăng và bị chặn trên nên hội tụ, và giới hạn là nghiệm của L = √(2 + L), tức L = 2.',
  },
  {
    id: 'tuyen-tinh',
    label: 'xₙ₊₁ = xₙ/2 + 1, x₀ = 4',
    g: 'x/2 + 1',
    x0: 4,
    gioiHan: 2,
    donDieu: 'giam-ngat',
    view: { x: [-0.5, 4.5], y: [-0.5, 4.5] },
    note: 'Bắt đầu phía trên điểm bất động 2: dãy giảm và bị chặn dưới bởi 2. Khoảng cách tới 2 giảm một nửa sau mỗi bước.',
  },
  {
    id: 'cos',
    label: 'xₙ₊₁ = cos xₙ, x₀ = 1',
    g: 'cos(x)',
    x0: 1,
    gioiHan: 0.7390851332151607,
    donDieu: 'khong-don-dieu',
    view: { x: [-0.2, 1.3], y: [-0.2, 1.3] },
    note: 'g giảm nên dãy nhảy qua lại hai bên điểm bất động (mạng nhện xoắn ốc): dãy không đơn điệu nhưng vẫn hội tụ về nghiệm của cos L = L.',
  },
  {
    id: 'ty-so-vang',
    label: 'xₙ₊₁ = 1 + 1/xₙ, x₀ = 1',
    g: '1 + 1/x',
    x0: 1,
    gioiHan: (1 + Math.sqrt(5)) / 2,
    donDieu: 'khong-don-dieu',
    view: { x: [0, 2.5], y: [0, 2.5] },
    note: 'Tỉ số hai số Fibonacci liên tiếp. Dãy dao động quanh (1 + √5)/2; các dãy con chỉ số chẵn và lẻ đơn điệu và cùng hội tụ về tỉ số vàng.',
  },
];
