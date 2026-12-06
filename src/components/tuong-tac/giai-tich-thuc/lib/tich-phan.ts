/** Logic cho minh hoạ chương Tích phân Lebesgue (Giải tích hàm biến thực). */

type Ham = (x: number) => number;

/** Bậc xấp xỉ thứ n của giá trị v ≥ 0 bằng hàm đơn giản: φₙ = min(n, ⌊2ⁿ v⌋ / 2ⁿ). */
export function xapXiDonGian(v: number, n: number): number {
  const s = 2 ** n;
  return Math.min(n, Math.floor(v * s) / s);
}

/** Tích phân số bằng quy tắc điểm giữa. */
export function tichPhanSo(f: Ham, a: number, b: number, n = 4000): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}

/** Tổng dưới Riemann với N khoảng đều: inf trên mỗi khoảng lấy bằng mẫu (chính xác với hàm đơn điệu). */
export function tongRiemannDuoi(f: Ham, a: number, b: number, N: number, mau = 32): number {
  const h = (b - a) / N;
  let s = 0;
  for (let i = 0; i < N; i++) {
    let m = Infinity;
    for (let j = 0; j <= mau; j++) m = Math.min(m, f(a + i * h + (j / mau) * h));
    s += m * h;
  }
  return s;
}

/** Các khoảng (xấp xỉ bằng lưới mẫu) tạo nên tập {x ∈ [a; b] : f(x) > y}. */
export function cacKhoangTren(f: Ham, a: number, b: number, y: number, mau = 2000): [number, number][] {
  const h = (b - a) / mau;
  const kq: [number, number][] = [];
  let dau: number | null = null;
  for (let i = 0; i < mau; i++) {
    const x = a + (i + 0.5) * h;
    const tren = f(x) > y;
    if (tren && dau === null) dau = a + i * h;
    if (!tren && dau !== null) {
      kq.push([dau, a + i * h]);
      dau = null;
    }
  }
  if (dau !== null) kq.push([dau, b]);
  return kq;
}

/** Độ đo Lebesgue của {x ∈ [a; b] : f(x) > y}, xấp xỉ bằng lưới mẫu. */
export function doDoTapTren(f: Ham, a: number, b: number, y: number, mau = 20000): number {
  const h = (b - a) / mau;
  let dem = 0;
  for (let i = 0; i < mau; i++) if (f(a + (i + 0.5) * h) > y) dem++;
  return dem * h;
}

/** Tổng Lebesgue: chia trục tung [0; max f] thành M mức yₖ = k·h, cộng h·λ({f > yₖ}) (tích phân của hàm đơn giản nằm dưới f). */
export function tongLebesgue(f: Ham, a: number, b: number, M: number): number {
  let ymax = 0;
  for (let i = 0; i <= 400; i++) ymax = Math.max(ymax, f(a + ((b - a) * i) / 400));
  const h = ymax / M;
  let s = 0;
  for (let k = 1; k <= M; k++) s += h * doDoTapTren(f, a, b, k * h, 4000);
  return s;
}

export interface DayHam {
  id: string;
  label: string;
  f: (n: number, x: number) => number;
  gioiHan: Ham;
  mien: [number, number];
  yMax: number;
  tichPhan: (n: number) => number;
  tichPhanGioiHan: number;
  doiChoDuoc: boolean;
  giaiThich: string;
}

export const DAY_HAM_MAU: DayHam[] = [
  {
    id: 'buou-nhon',
    label: 'bướu nhọn fₙ = n trên (0; 1/n)',
    f: (n, x) => (x > 0 && x < 1 / n ? n : 0),
    gioiHan: () => 0,
    mien: [0, 1],
    yMax: 20,
    tichPhan: () => 1,
    tichPhanGioiHan: 0,
    doiChoDuoc: false,
    giaiThich: 'Bướu hẹp dần nhưng cao dần, diện tích luôn là 1. Không có hàm khả tích nào chặn trên mọi fₙ: hàm nhỏ nhất làm được việc đó cỡ 1/x, không khả tích trên (0; 1).',
  },
  {
    id: 'buou-truot',
    label: 'bướu trượt fₙ = 1 trên [n; n + 1]',
    f: (n, x) => (x >= n && x <= n + 1 ? 1 : 0),
    gioiHan: () => 0,
    mien: [0, 12],
    yMax: 1.5,
    tichPhan: () => 1,
    tichPhanGioiHan: 0,
    doiChoDuoc: false,
    giaiThich: 'Khối diện tích 1 chạy ra vô cùng: tại mỗi điểm cố định, fₙ rồi cũng bằng 0. Hàm chặn chung phải bằng 1 trên cả [1; +∞), không khả tích.',
  },
  {
    id: 'x-mu-n',
    label: 'fₙ = xⁿ trên [0; 1]',
    f: (n, x) => (x >= 0 && x <= 1 ? x ** n : 0),
    gioiHan: (x) => (x === 1 ? 1 : 0),
    mien: [0, 1],
    yMax: 1.2,
    tichPhan: (n) => 1 / (n + 1),
    tichPhanGioiHan: 0,
    doiChoDuoc: true,
    giaiThich: 'Giới hạn bằng 0 hầu khắp nơi (trừ x = 1) và |fₙ| ≤ 1, hàm hằng 1 khả tích trên [0; 1]: định lý hội tụ bị chặn cho phép đổi chỗ.',
  },
  {
    id: 'mu-tang',
    label: 'fₙ = (1 − x/n)ⁿ trên [0; n]',
    f: (n, x) => (x >= 0 && x <= n ? (1 - x / n) ** n : 0),
    gioiHan: (x) => (x >= 0 ? Math.exp(-x) : 0),
    mien: [0, 8],
    yMax: 1.2,
    tichPhan: (n) => n / (n + 1),
    tichPhanGioiHan: 1,
    doiChoDuoc: true,
    giaiThich: 'fₙ ≥ 0 tăng theo n về e^(−x): định lý hội tụ đơn điệu cho ∫fₙ → ∫e^(−x) = 1.',
  },
];
