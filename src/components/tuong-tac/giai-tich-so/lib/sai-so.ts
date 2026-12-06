/**
 * Sai số và số gần đúng (chương 1 môn Giải tích số). Hàm thuần, có test ở
 * tests/unit/giai-tich-so/sai-so.test.ts.
 */

/** Δ = |A − a| */
export function saiSoTuyetDoi(dung: number, ganDung: number): number {
  return Math.abs(dung - ganDung);
}

/** δ = |A − a| / |a| (chia cho số gần đúng, như trong giáo trình Việt Nam). */
export function saiSoTuongDoi(dung: number, ganDung: number): number {
  if (ganDung === 0) return Infinity;
  return Math.abs(dung - ganDung) / Math.abs(ganDung);
}

/**
 * Làm tròn tới k chữ số thập phân theo quy tắc nửa lên (xa số 0).
 * Làm việc trên biểu diễn thập phân ngắn nhất của số (toPrecision(15)) để 2,345 → 2,35
 * dù trong máy 2,345 là 2,34499999…
 */
export function lamTron(x: number, k: number): number {
  if (!Number.isFinite(x)) return x;
  const s = Math.sign(x);
  const a = Number(Math.abs(x).toPrecision(15));
  const scaled = Number((a * 10 ** k).toPrecision(15));
  return (s * Math.round(scaled)) / 10 ** k || 0;
}

/** Làm tròn tới t chữ số có nghĩa (nửa lên). */
export function lamTronCoNghia(x: number, t: number): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const e = Math.floor(Math.log10(Math.abs(Number(Math.abs(x).toPrecision(15)))));
  const k = t - 1 - e;
  if (k >= 0) return lamTron(x, k);
  const p = 10 ** -k;
  return Math.sign(x) * Math.round(Number((Math.abs(x) / p).toPrecision(15))) * p;
}

/** Tách chuỗi số thập phân thành các chữ số kèm hàng (10^hang). */
function tachChuSo(s: string): { d: string; hang: number }[] {
  const t = s.trim().replace(',', '.').replace(/^[+-]/, '');
  const [nguyen = '', thapPhan = ''] = t.split('.');
  const out: { d: string; hang: number }[] = [];
  for (let i = 0; i < nguyen.length; i++) out.push({ d: nguyen[i]!, hang: nguyen.length - 1 - i });
  for (let i = 0; i < thapPhan.length; i++) out.push({ d: thapPhan[i]!, hang: -(i + 1) });
  const dau = out.findIndex((c) => c.d !== '0');
  return dau < 0 ? [] : out.slice(dau);
}

/** Số chữ số có nghĩa của số viết dạng chuỗi thập phân. */
export function chuSoCoNghia(s: string): number {
  return tachChuSo(s).length;
}

export interface ChuSo {
  d: string;
  /** chữ số ở hàng 10^hang */
  hang: number;
  chac: boolean;
}

/**
 * Chữ số a_k (ở hàng 10^k) của số gần đúng a là chữ số chắc nếu Δa ≤ ω·10^k.
 * ω = 1/2 (nghĩa hẹp, mặc định) hoặc ω = 1 (nghĩa rộng).
 * Nếu một chữ số chắc thì mọi chữ số đứng bên trái nó cũng chắc.
 */
export function chuSoChac(a: string, delta: number, omega = 0.5): { chuSo: ChuSo[]; soChuSoChac: number } {
  const chuSo = tachChuSo(a).map(({ d, hang }) => ({
    d,
    hang,
    chac: delta <= omega * 10 ** hang * (1 + 1e-12),
  }));
  return { chuSo, soChuSoChac: chuSo.filter((c) => c.chac).length };
}

/** Đạo hàm riêng theo biến i bằng sai phân trung tâm (dùng cho ước lượng lan truyền). */
function daoHamRieng(f: (x: number[]) => number, x: number[], i: number): number {
  const h = 1e-6 * Math.max(1, Math.abs(x[i]!));
  const xp = [...x];
  const xm = [...x];
  xp[i]! += h;
  xm[i]! -= h;
  return (f(xp) - f(xm)) / (2 * h);
}

/** Công thức tổng quát: Δy ≈ Σ |∂f/∂x_i| Δx_i. */
export function uocLuongLanTruyen(f: (x: number[]) => number, x: number[], dx: number[]): number {
  return x.reduce((s, _, i) => s + Math.abs(daoHamRieng(f, x, i)) * dx[i]!, 0);
}

/**
 * Khoảng giá trị thật của f khi mỗi x_i chạy trong [x_i − Δx_i, x_i + Δx_i]
 * (lấy mẫu lưới đều, gồm cả các đỉnh của hộp).
 */
export function khoangThat(f: (x: number[]) => number, x: number[], dx: number[], luoi = 21): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  const n = x.length;
  const idx = new Array<number>(n).fill(0);
  for (;;) {
    const p = x.map((v, i) => v - dx[i]! + (2 * dx[i]! * idx[i]!) / (luoi - 1));
    const v = f(p);
    if (Number.isFinite(v)) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    let k = 0;
    while (k < n && ++idx[k]! >= luoi) idx[k++] = 0;
    if (k === n) break;
  }
  return [lo, hi];
}

export interface PhepToanT {
  cong: (a: number, b: number) => number;
  tru: (a: number, b: number) => number;
  nhan: (a: number, b: number) => number;
  chia: (a: number, b: number) => number;
  can: (a: number) => number;
  sin: (a: number) => number;
  cos: (a: number) => number;
  /** làm tròn một hằng số đầu vào */
  so: (a: number) => number;
}

/**
 * Mô phỏng máy tính thập phân t chữ số: mỗi phép toán cho kết quả đúng rồi làm tròn
 * về t chữ số có nghĩa.
 */
export function tinhVoiTChuSo(t: number, bieuThuc: (op: PhepToanT) => number): number {
  const r = (v: number) => lamTronCoNghia(v, t);
  const op: PhepToanT = {
    cong: (a, b) => r(r(a) + r(b)),
    tru: (a, b) => r(r(a) - r(b)),
    nhan: (a, b) => r(r(a) * r(b)),
    chia: (a, b) => r(r(a) / r(b)),
    can: (a) => r(Math.sqrt(r(a))),
    sin: (a) => r(Math.sin(r(a))),
    cos: (a) => r(Math.cos(r(a))),
    so: r,
  };
  return bieuThuc(op);
}

/** Epsilon máy: số dương nhỏ nhất dạng 2^-k mà 1 + ε > 1 trong số học double. */
export function epsilonMay(): number {
  let e = 1;
  while (1 + e / 2 > 1) e /= 2;
  return e;
}
