/**
 * Logic minh hoạ chương 6 (chuỗi số, chuỗi luỹ thừa) của Giải tích 1: tổng riêng,
 * cận tích phân, tỉ số d'Alembert và căn Cauchy, chuỗi đan dấu, đổi thứ tự (Riemann),
 * tổng riêng và bán kính hội tụ của chuỗi luỹ thừa.
 */

type Seq = (n: number) => number;

/** [S_{n0}, S_{n0+1}, …] gồm `so` tổng riêng của Σ_{n ≥ n0} a(n). */
export function tongRieng(a: Seq, n0: number, so: number): number[] {
  const out: number[] = [];
  let s = 0;
  for (let k = 0; k < so; k++) {
    s += a(n0 + k);
    out.push(s);
  }
  return out;
}

/** ln n! (cộng dồn, có nhớ). */
const LN_GT: number[] = [0];
export function lnGiaiThua(n: number): number {
  for (let k = LN_GT.length; k <= n; k++) LN_GT.push(LN_GT[k - 1]! + Math.log(k));
  return LN_GT[n]!;
}

/* ---------------- Chuỗi mẫu: tổng riêng ---------------- */

export interface MauChuoi {
  id: string;
  label: string;
  a: Seq;
  n0: number;
  /** tổng đúng (bỏ trống nếu phân kỳ) */
  tong?: number;
  nhanTong?: string;
  /** cận trên của |S − S_N| (nếu không ghi: hội tụ rất nhanh) */
  phanDu?: (N: number) => number;
  /** khung trục tung đề xuất */
  y: [number, number];
  note: string;
}

export const CHUOI_MAU: MauChuoi[] = [
  {
    id: 'hinh-hoc',
    label: 'Σ (1/2)ⁿ, n ≥ 1 (hình học)',
    a: (n) => 0.5 ** n,
    n0: 1,
    tong: 1,
    nhanTong: '1',
    y: [0, 1.3],
    note: 'Mỗi bước đi thêm một nửa quãng còn lại: S_n = 1 − (1/2)ⁿ → 1.',
  },
  {
    id: 'hinh-hoc-am',
    label: 'Σ (−2/3)ⁿ, n ≥ 0 (hình học, công bội âm)',
    a: (n) => (-2 / 3) ** n,
    n0: 0,
    tong: 0.6,
    nhanTong: '3/5',
    y: [0, 1.2],
    note: 'Công bội âm: tổng riêng nhảy qua lại quanh 1/(1 − q) = 3/5 và co dần vì |q| < 1.',
  },
  {
    id: 'long-nhau',
    label: 'Σ 1/(n(n + 1)) (lồng nhau)',
    a: (n) => 1 / (n * (n + 1)),
    n0: 1,
    tong: 1,
    nhanTong: '1',
    phanDu: (N) => 1 / N,
    y: [0, 1.3],
    note: '1/(n(n + 1)) = 1/n − 1/(n + 1): các số hạng triệt tiêu, S_n = 1 − 1/(n + 1).',
  },
  {
    id: 'binh-phuong',
    label: 'Σ 1/n²',
    a: (n) => 1 / (n * n),
    n0: 1,
    tong: (Math.PI * Math.PI) / 6,
    nhanTong: 'π²/6',
    phanDu: (N) => 1 / N,
    y: [0, 2],
    note: 'Hội tụ (về π²/6, bài toán Basel) nhưng chậm: phần dư sau N số hạng xấp xỉ 1/N.',
  },
  {
    id: 'giai-thua',
    label: 'Σ 1/n!, n ≥ 0',
    a: (n) => Math.exp(-lnGiaiThua(n)),
    n0: 0,
    tong: Math.E,
    nhanTong: 'e',
    y: [0, 3.2],
    note: 'Hội tụ cực nhanh về e: chỉ sau khoảng 10 số hạng đã đúng tới 7 chữ số.',
  },
  {
    id: 'dieu-hoa',
    label: 'Σ 1/n (điều hoà)',
    a: (n) => 1 / n,
    n0: 1,
    y: [0, 6],
    note: 'Số hạng → 0 nhưng chuỗi phân kỳ: S_n tăng như ln n, chậm nhưng không bị chặn.',
  },
  {
    id: 'ln',
    label: 'Σ ln(1 + 1/n)',
    a: (n) => Math.log(1 + 1 / n),
    n0: 1,
    y: [0, 6],
    note: 'Lồng nhau: S_n = ln(n + 1) → +∞. Một chuỗi có số hạng → 0 mà vẫn phân kỳ.',
  },
  {
    id: 'dao-dong',
    label: 'Σ (−1)ⁿ, n ≥ 0',
    a: (n) => (-1) ** n,
    n0: 0,
    y: [-0.5, 1.5],
    note: 'Số hạng không tiến về 0 nên phân kỳ: tổng riêng nhảy giữa 1 và 0 mãi mãi.',
  },
];

/* ---------------- Tiêu chuẩn tích phân ---------------- */

/** Với a_n = 1/nᵖ: S_N cùng hai cận ∫₁^{N+1} f ≤ S_N ≤ a₁ + ∫₁^N f. */
export function canTichPhan(p: number, N: number): { tong: number; duoi: number; tren: number } {
  const I = (b: number) => (p === 1 ? Math.log(b) : (b ** (1 - p) - 1) / (1 - p));
  let tong = 0;
  for (let n = 1; n <= N; n++) tong += n ** -p;
  return { tong, duoi: I(N + 1), tren: 1 + I(N) };
}

/* ---------------- Tỉ số d'Alembert, căn Cauchy ---------------- */

export interface MauTiSo {
  id: string;
  label: string;
  /** ln a_n (a_n > 0) */
  logA: Seq;
  /** giới hạn chung của tỉ số và căn bậc n */
  L: number;
  nhanL: string;
  /** chuỗi thực sự hội tụ hay không (để nói rõ khi L = 1) */
  hoiTu: boolean;
  note: string;
}

export const TI_SO_MAU: MauTiSo[] = [
  {
    id: 'n2-20n',
    label: 'Σ n²/20ⁿ (Thực chiến)',
    logA: (n) => 2 * Math.log(n) - n * Math.log(20),
    L: 1 / 20,
    nhanL: '1/20',
    hoiTu: true,
    note: 'Luỹ thừa 20ⁿ ở mẫu áp đảo n² ở tử: tỉ số tiến về 1/20 < 1, chuỗi hội tụ.',
  },
  {
    id: 'n2-5n',
    label: 'Σ n²/5ⁿ (Thực chiến)',
    logA: (n) => 2 * Math.log(n) - n * Math.log(5),
    L: 1 / 5,
    nhanL: '1/5',
    hoiTu: true,
    note: 'Tỉ số (1 + 1/n)²/5 giảm dần về 1/5. Mấy số hạng đầu tỉ số còn lớn (tới 0,8), không ảnh hưởng kết luận.',
  },
  {
    id: 'giai-thua-nn',
    label: 'Σ n!/nⁿ',
    logA: (n) => lnGiaiThua(n) - n * Math.log(n),
    L: 1 / Math.E,
    nhanL: '1/e',
    hoiTu: true,
    note: 'Tỉ số (n/(n + 1))ⁿ = 1/(1 + 1/n)ⁿ → 1/e < 1: hội tụ.',
  },
  {
    id: '2n-giai-thua',
    label: 'Σ 2ⁿ/n!',
    logA: (n) => n * Math.LN2 - lnGiaiThua(n),
    L: 0,
    nhanL: '0',
    hoiTu: true,
    note: 'Giai thừa tăng nhanh hơn mọi luỹ thừa: tỉ số 2/(n + 1) → 0, hội tụ (tổng là e² − 1).',
  },
  {
    id: 'p-2',
    label: 'Σ 1/n²',
    logA: (n) => -2 * Math.log(n),
    L: 1,
    nhanL: '1',
    hoiTu: true,
    note: 'Tỉ số → 1: tiêu chuẩn d\'Alembert không kết luận được. Chuỗi này hội tụ (so sánh với tích phân).',
  },
  {
    id: 'dieu-hoa',
    label: 'Σ 1/n',
    logA: (n) => -Math.log(n),
    L: 1,
    nhanL: '1',
    hoiTu: false,
    note: 'Tỉ số cũng → 1 như Σ 1/n², nhưng chuỗi này phân kỳ: L = 1 thật sự không cho thông tin.',
  },
];

export function tiSo(m: MauTiSo, n: number): number {
  return Math.exp(m.logA(n + 1) - m.logA(n));
}

export function canBacN(m: MauTiSo, n: number): number {
  return Math.exp(m.logA(n) / n);
}

/* ---------------- Chuỗi đan dấu ---------------- */

export interface MauDanDau {
  id: string;
  label: string;
  /** Σ (−1)^{n−1} b(n), n ≥ 1, b dương giảm về 0 */
  b: Seq;
  tong: number;
  nhanTong: string;
  /** Σ b(n) có hội tụ không (hội tụ tuyệt đối hay bán hội tụ) */
  tuyetDoi: boolean;
}

export const DAN_DAU_MAU: MauDanDau[] = [
  { id: 'ln2', label: '1 − 1/2 + 1/3 − 1/4 + …', b: (n) => 1 / n, tong: Math.LN2, nhanTong: 'ln 2', tuyetDoi: false },
  { id: 'leibniz', label: '1 − 1/3 + 1/5 − 1/7 + …', b: (n) => 1 / (2 * n - 1), tong: Math.PI / 4, nhanTong: 'π/4', tuyetDoi: false },
  { id: 'binh-phuong', label: '1 − 1/4 + 1/9 − 1/16 + …', b: (n) => 1 / (n * n), tong: (Math.PI * Math.PI) / 12, nhanTong: 'π²/12', tuyetDoi: true },
  { id: 'giai-thua', label: '1 − 1 + 1/2! − 1/3! + …', b: (n) => Math.exp(-lnGiaiThua(n - 1)), tong: 1 / Math.E, nhanTong: '1/e', tuyetDoi: true },
];

/**
 * Đổi thứ tự chuỗi 1 − 1/2 + 1/3 − … (Riemann): tổng hiện tại ≤ T thì lấy số hạng dương kế tiếp
 * (1, 1/3, 1/5, …), ngược lại lấy số hạng âm kế tiếp (−1/2, −1/4, …). Mỗi số hạng dùng đúng một lần.
 */
export function doiThuTu(T: number, N: number): { soHang: number[]; tongRieng: number[] } {
  const soHang: number[] = [];
  const tr: number[] = [];
  let s = 0;
  let le = 1;
  let chan = 2;
  for (let k = 0; k < N; k++) {
    let t: number;
    if (s <= T) {
      t = 1 / le;
      le += 2;
    } else {
      t = -1 / chan;
      chan += 2;
    }
    s += t;
    soHang.push(t);
    tr.push(s);
  }
  return { soHang, tongRieng: tr };
}

/* ---------------- Chuỗi luỹ thừa ---------------- */

export interface MauLuyThua {
  id: string;
  label: string;
  /** tâm: Σ cₙ (x − x0)ⁿ */
  x0: number;
  n0: number;
  /** ln|cₙ| (−∞ nếu cₙ = 0) */
  logHeSo: Seq;
  /** dấu của cₙ */
  dau: Seq;
  R: number;
  /** đầu mút trái, phải có thuộc miền hội tụ không */
  trai: boolean;
  phai: boolean;
  tong?: (x: number) => number;
  nhanTong?: string;
  view: { x: [number, number]; y: [number, number] };
  note: string;
}

const LN3 = Math.log(3);
const LN4 = Math.log(4);

export const LUY_THUA_MAU: MauLuyThua[] = [
  {
    id: 'hinh-hoc',
    label: 'Σ xⁿ',
    x0: 0,
    n0: 0,
    logHeSo: () => 0,
    dau: () => 1,
    R: 1,
    trai: false,
    phai: false,
    tong: (x) => 1 / (1 - x),
    nhanTong: '1/(1 − x)',
    view: { x: [-2, 2], y: [-2, 6] },
    note: 'Miền hội tụ (−1; 1). Tại x = ±1 số hạng không → 0. Ngoài khoảng, tổng riêng bùng nổ dù hàm 1/(1 − x) vẫn xác định.',
  },
  {
    id: 'tc-3',
    label: 'Σ (x + 1)ⁿ/(3ⁿ·n) (Thực chiến)',
    x0: -1,
    n0: 1,
    logHeSo: (n) => -n * LN3 - Math.log(n),
    dau: () => 1,
    R: 3,
    trai: true,
    phai: false,
    tong: (x) => -Math.log(1 - (x + 1) / 3),
    nhanTong: '−ln(1 − (x + 1)/3)',
    view: { x: [-5.5, 3.5], y: [-2, 4] },
    note: 'Tâm −1, bán kính 3. Đầu mút trái x = −4 cho chuỗi đan dấu Σ(−1)ⁿ/n (hội tụ), đầu mút phải x = 2 cho chuỗi điều hoà (phân kỳ): miền [−4; 2).',
  },
  {
    id: 'tc-4',
    label: 'Σ (x − 1)ⁿ/(4ⁿ·n) (Thực chiến)',
    x0: 1,
    n0: 1,
    logHeSo: (n) => -n * LN4 - Math.log(n),
    dau: () => 1,
    R: 4,
    trai: true,
    phai: false,
    tong: (x) => -Math.log(1 - (x - 1) / 4),
    nhanTong: '−ln(1 − (x − 1)/4)',
    view: { x: [-5, 7], y: [-2, 4] },
    note: 'Tâm 1, bán kính 4, miền [−3; 5): đầu mút trái hội tụ (Leibniz), đầu mút phải phân kỳ (điều hoà).',
  },
  {
    id: 'mu',
    label: 'Σ xⁿ/n! (chuỗi của eˣ)',
    x0: 0,
    n0: 0,
    logHeSo: (n) => -lnGiaiThua(n),
    dau: () => 1,
    R: Infinity,
    trai: false,
    phai: false,
    tong: Math.exp,
    nhanTong: 'eˣ',
    view: { x: [-4, 4], y: [-2, 20] },
    note: 'Bán kính vô hạn: với mỗi x cố định, đủ nhiều số hạng là xấp xỉ tốt, nhưng x càng xa 0 càng cần nhiều số hạng.',
  },
  {
    id: 'ln',
    label: 'Σ (−1)ⁿ⁺¹xⁿ/n (chuỗi của ln(1 + x))',
    x0: 0,
    n0: 1,
    logHeSo: (n) => -Math.log(n),
    dau: (n) => (n % 2 ? 1 : -1),
    R: 1,
    trai: false,
    phai: true,
    tong: (x) => Math.log(1 + x),
    nhanTong: 'ln(1 + x)',
    view: { x: [-1.5, 2], y: [-3, 2] },
    note: 'Miền (−1; 1]: tại x = 1 được chuỗi đan dấu hội tụ về ln 2; với x > 1 tổng riêng dao động ngày càng mạnh dù ln(1 + x) vẫn xác định.',
  },
  {
    id: 'arctan',
    label: 'Σ (−1)ᵏx²ᵏ⁺¹/(2k + 1) (chuỗi của arctan x)',
    x0: 0,
    n0: 0,
    logHeSo: (n) => (n % 2 ? -Math.log(n) : -Infinity),
    dau: (n) => (n % 4 === 1 ? 1 : -1),
    R: 1,
    trai: true,
    phai: true,
    tong: Math.atan,
    nhanTong: 'arctan x',
    view: { x: [-2, 2], y: [-2, 2] },
    note: 'arctan xác định và trơn trên cả ℝ, nhưng chuỗi Maclaurin chỉ hội tụ trên [−1; 1]. Tại x = 1: 1 − 1/3 + 1/5 − … = π/4.',
  },
];

/** S_N(x) = Σ_{n=n0}^{N} cₙ(x − x0)ⁿ, tính qua logarit để tránh tràn số. */
export function tongRiengLuyThua(m: MauLuyThua, x: number, N: number): number {
  const t = x - m.x0;
  const lnT = Math.log(Math.abs(t));
  let s = 0;
  for (let n = m.n0; n <= N; n++) {
    const lc = m.logHeSo(n);
    if (lc === -Infinity) continue;
    if (t === 0) {
      if (n === 0) s += m.dau(0) * Math.exp(lc);
      continue;
    }
    const dauT = t < 0 && n % 2 ? -1 : 1;
    s += m.dau(n) * dauT * Math.exp(lc + n * lnT);
  }
  return s;
}

/** Ước lượng bán kính hội tụ 1/limsup |cₙ|^{1/n}, lấy max trên các n ∈ [N/2; N] có cₙ ≠ 0. */
export function banKinhUocLuong(m: MauLuyThua, N: number): number {
  let lim = 0;
  for (let n = Math.max(1, Math.floor(N / 2)); n <= N; n++) {
    const lc = m.logHeSo(n);
    if (lc === -Infinity) continue;
    lim = Math.max(lim, Math.exp(lc / n));
  }
  return lim === 0 ? Infinity : 1 / lim;
}
