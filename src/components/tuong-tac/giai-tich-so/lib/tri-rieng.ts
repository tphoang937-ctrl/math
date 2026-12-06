/**
 * Phương pháp luỹ thừa tìm trị riêng trội (chương 7 môn Giải tích số).
 * Test: tests/unit/giai-tich-so/tri-rieng.test.ts.
 */

export type MaTran = number[][];

export function nhanMaTranVecto(A: MaTran, x: number[]): number[] {
  return A.map((hang) => hang.reduce((s, a, j) => s + a * x[j]!, 0));
}

export function tichVoHuong(u: number[], v: number[]): number {
  return u.reduce((s, c, i) => s + c * v[i]!, 0);
}

export function chuan2(x: number[]): number {
  return Math.hypot(...x);
}

export function chuanVoCuc(x: number[]): number {
  return x.reduce((m, c) => Math.max(m, Math.abs(c)), 0);
}

/** Thương Rayleigh R(A, x) = (xᵀAx)/(xᵀx). */
export function thuongRayleigh(A: MaTran, x: number[]): number {
  const mau = tichVoHuong(x, x);
  if (mau === 0) return Number.NaN;
  return tichVoHuong(x, nhanMaTranVecto(A, x)) / mau;
}

export interface BuocLuyThua {
  k: number;
  x: number[];
  ax: number[];
  lambda: number;
  chuanAx: number;
  /** Chuẩn phần dư ‖Ax^(k) − λ^(k)x^(k)‖₂ */
  lech: number;
}

function chuanHoa(v: number[], chuan: '2' | 'inf'): { x: number[]; heSo: number } {
  if (chuan === '2') {
    const n = chuan2(v);
    if (n === 0) return { x: [...v], heSo: 0 };
    return { x: v.map((c) => c / n), heSo: n };
  }
  let idx = 0;
  for (let i = 1; i < v.length; i++) {
    if (Math.abs(v[i]!) > Math.abs(v[idx]!)) idx = i;
  }
  const s = v[idx]!;
  if (s === 0) return { x: [...v], heSo: 0 };
  return { x: v.map((c) => c / s), heSo: s };
}

function tinhLech(ax: number[], x: number[], lam: number): number {
  return chuan2(ax.map((v, i) => v - lam * x[i]!));
}

/** Phương pháp luỹ thừa chuẩn hoá tại mỗi bước bằng chuẩn 2 hoặc chuẩn ∞. */
export function phuongPhapLuyThua(
  A: MaTran,
  x0: number[],
  opts: { soBuoc?: number; chuan?: '2' | 'inf'; tol?: number } = {},
): BuocLuyThua[] {
  const soBuoc = opts.soBuoc ?? 20;
  const chuan = opts.chuan ?? '2';
  let x = chuanHoa(x0, chuan).x;
  const out: BuocLuyThua[] = [];
  for (let k = 0; k <= soBuoc; k++) {
    const ax = nhanMaTranVecto(A, x);
    const lambda = thuongRayleigh(A, x);
    const { x: xTiep, heSo } = chuanHoa(ax, chuan);
    const lech = tinhLech(ax, x, lambda);
    out.push({ k, x, ax, lambda, chuanAx: heSo, lech });
    if (k === soBuoc || heSo === 0 || (opts.tol !== undefined && lech <= opts.tol)) break;
    x = xTiep;
  }
  return out;
}

/** Giải hệ tuyến tính nhỏ Mx = b bằng khử Gauss có chọn trụ một phần. */
function giaiHe(M: MaTran, b: number[]): number[] {
  const n = b.length;
  const A = M.map((h, i) => [...h, b[i]!]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i]![k]!) > Math.abs(A[p]![k]!)) p = i;
    if (Math.abs(A[p]![k]!) < 1e-14) throw new Error('Ma trận suy biến khi dịch chuyển.');
    [A[k], A[p]] = [A[p]!, A[k]!];
    for (let i = k + 1; i < n; i++) {
      const m = A[i]![k]! / A[k]![k]!;
      for (let j = k; j <= n; j++) A[i]![j]! -= m * A[k]![j]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i]![n]!;
    for (let j = i + 1; j < n; j++) s -= A[i]![j]! * x[j]!;
    x[i] = s / A[i]![i]!;
  }
  return x;
}

/** Phương pháp luỹ thừa nghịch đảo dịch chuyển tìm trị riêng gần `mu` nhất. */
export function luyThuaDichChuyen(
  A: MaTran,
  x0: number[],
  mu: number,
  opts: { soBuoc?: number; tol?: number } = {},
): BuocLuyThua[] {
  const soBuoc = opts.soBuoc ?? 15;
  const M = A.map((hang, i) => hang.map((v, j) => (i === j ? v - mu : v)));
  let x = chuanHoa(x0, '2').x;
  const out: BuocLuyThua[] = [];
  for (let k = 0; k <= soBuoc; k++) {
    const ax = nhanMaTranVecto(A, x);
    const lambda = thuongRayleigh(A, x);
    const lech = tinhLech(ax, x, lambda);
    const y = giaiHe(M, x);
    const { x: xTiep, heSo } = chuanHoa(y, '2');
    out.push({ k, x, ax, lambda, chuanAx: heSo, lech });
    if (k === soBuoc || heSo === 0 || (opts.tol !== undefined && lech <= opts.tol)) break;
    x = xTiep;
  }
  return out;
}
