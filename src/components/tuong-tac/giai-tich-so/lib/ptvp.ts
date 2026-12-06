/**
 * Giải gần đúng phương trình vi phân thường (chương 6 môn Giải tích số).
 * Hàm thuần, trả về toàn bộ các bước để minh hoạ và bảng lặp dùng lại được.
 * Test: tests/unit/giai-tich-so/ptvp.test.ts.
 */

export type RHS = (t: number, y: number) => number;
export type RHSSys = (t: number, y: number[]) => number[];

export interface BuocEuler {
  n: number;
  t: number;
  y: number;
  f: number;
}

export interface BuocHeun {
  n: number;
  t: number;
  y: number;
  k1: number;
  yDuDoan: number;
  k2: number;
}

export interface BuocRK4 {
  n: number;
  t: number;
  y: number;
  k1: number;
  k2: number;
  k3: number;
  k4: number;
}

export interface BuocHeODE {
  n: number;
  t: number;
  y: number[];
}

/** Phương pháp Euler hiện: yₙ₊₁ = yₙ + h·f(tₙ, yₙ). */
export function eulerHien(f: RHS, t0: number, y0: number, h: number, soBuoc: number): BuocEuler[] {
  const out: BuocEuler[] = [];
  let t = t0;
  let y = y0;
  for (let n = 0; n <= soBuoc; n++) {
    const fn = f(t, y);
    out.push({ n, t, y, f: fn });
    if (n === soBuoc || !Number.isFinite(y) || Math.abs(y) > 1e12) break;
    y = y + h * fn;
    t = t0 + (n + 1) * h;
  }
  return out;
}

/**
 * Phương pháp Euler cải tiến (Heun) với `soVong` vòng hiệu chỉnh (mặc định 1):
 * y* = yₙ + h·f(tₙ, yₙ), sau đó lặp yₙ₊₁ ← yₙ + (h/2)·[f(tₙ, yₙ) + f(tₙ₊₁, y*)].
 */
export function eulerCaiTienLap(
  f: RHS,
  t0: number,
  y0: number,
  h: number,
  soBuoc: number,
  soVong = 1,
): BuocHeun[] {
  const out: BuocHeun[] = [];
  let t = t0;
  let y = y0;
  for (let n = 0; n <= soBuoc; n++) {
    const k1 = f(t, y);
    const yDuDoan = y + h * k1;
    const tNext = t0 + (n + 1) * h;
    let yCorr = yDuDoan;
    let k2 = f(tNext, yCorr);
    for (let v = 0; v < soVong; v++) {
      k2 = f(tNext, yCorr);
      yCorr = y + (h / 2) * (k1 + k2);
    }
    out.push({ n, t, y, k1, yDuDoan, k2 });
    if (n === soBuoc || !Number.isFinite(y) || Math.abs(y) > 1e12) break;
    y = yCorr;
    t = tNext;
  }
  return out;
}

/** Euler cải tiến chuẩn (1 vòng hiệu chỉnh = RK2 Heun). */
export function eulerCaiTien(f: RHS, t0: number, y0: number, h: number, soBuoc: number): BuocHeun[] {
  return eulerCaiTienLap(f, t0, y0, h, soBuoc, 1);
}

/** RK2 biến thể Heun (tên thường dùng trong đề thi Việt Nam). */
export function rk2Heun(f: RHS, t0: number, y0: number, h: number, soBuoc: number): BuocHeun[] {
  return eulerCaiTien(f, t0, y0, h, soBuoc);
}

/** RK2 biến thể trung điểm: yₙ₊₁ = yₙ + h·f(tₙ + h/2, yₙ + (h/2)·f(tₙ, yₙ)). */
export function rk2TrungDiem(f: RHS, t0: number, y0: number, h: number, soBuoc: number): BuocHeun[] {
  const out: BuocHeun[] = [];
  let t = t0;
  let y = y0;
  for (let n = 0; n <= soBuoc; n++) {
    const k1 = f(t, y);
    const yDuDoan = y + (h / 2) * k1;
    const k2 = f(t + h / 2, yDuDoan);
    out.push({ n, t, y, k1, yDuDoan, k2 });
    if (n === soBuoc || !Number.isFinite(y) || Math.abs(y) > 1e12) break;
    y = y + h * k2;
    t = t0 + (n + 1) * h;
  }
  return out;
}

/** Phương pháp Runge–Kutta bậc 4 cổ điển. */
export function rk4(f: RHS, t0: number, y0: number, h: number, soBuoc: number): BuocRK4[] {
  const out: BuocRK4[] = [];
  let t = t0;
  let y = y0;
  for (let n = 0; n <= soBuoc; n++) {
    const k1 = f(t, y);
    const k2 = f(t + h / 2, y + (h / 2) * k1);
    const k3 = f(t + h / 2, y + (h / 2) * k2);
    const k4 = f(t + h, y + h * k3);
    out.push({ n, t, y, k1, k2, k3, k4 });
    if (n === soBuoc || !Number.isFinite(y) || Math.abs(y) > 1e12) break;
    y = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t = t0 + (n + 1) * h;
  }
  return out;
}

/** Euler ẩn cho phương trình thử y′ = λy: yₙ₊₁ = yₙ / (1 − hλ). */
export function eulerAnTuyenTinh(lam: number, t0: number, y0: number, h: number, soBuoc: number): BuocEuler[] {
  const out: BuocEuler[] = [];
  let t = t0;
  let y = y0;
  const mau = 1 - h * lam;
  for (let n = 0; n <= soBuoc; n++) {
    out.push({ n, t, y, f: lam * y });
    if (n === soBuoc || !Number.isFinite(y) || Math.abs(y) > 1e12 || Math.abs(mau) < 1e-12) break;
    y = y / mau;
    t = t0 + (n + 1) * h;
  }
  return out;
}

export const nhanOnDinhEulerHien = (z: number): number => 1 + z;
export const nhanOnDinhEulerAn = (z: number): number => 1 / (1 - z);
export const nhanOnDinhRK2 = (z: number): number => 1 + z + (z * z) / 2;
export const nhanOnDinhRK4 = (z: number): number => 1 + z + (z * z) / 2 + (z * z * z) / 6 + (z ** 4) / 24;

export function onDinhTuyenTinh(pp: 'euler-hien' | 'euler-an' | 'rk2' | 'rk4', z: number): boolean {
  if (pp === 'euler-an') return Math.abs(1 - z) > 1e-12 && Math.abs(nhanOnDinhEulerAn(z)) <= 1;
  const r =
    pp === 'euler-hien'
      ? nhanOnDinhEulerHien(z)
      : pp === 'rk2'
        ? nhanOnDinhRK2(z)
        : nhanOnDinhRK4(z);
  return Math.abs(r) <= 1;
}

const congVec = (a: number[], b: number[], s: number): number[] => a.map((v, i) => v + s * b[i]!);

/** Euler hiện cho hệ phương trình vi phân cấp 1. */
export function eulerHe(f: RHSSys, t0: number, y0: number[], h: number, soBuoc: number): BuocHeODE[] {
  const out: BuocHeODE[] = [];
  let t = t0;
  let y = [...y0];
  for (let n = 0; n <= soBuoc; n++) {
    out.push({ n, t, y: [...y] });
    if (n === soBuoc) break;
    const k = f(t, y);
    y = congVec(y, k, h);
    t = t0 + (n + 1) * h;
  }
  return out;
}

/** Runge–Kutta bậc 4 cho hệ phương trình vi phân cấp 1. */
export function rk4He(f: RHSSys, t0: number, y0: number[], h: number, soBuoc: number): BuocHeODE[] {
  const out: BuocHeODE[] = [];
  let t = t0;
  let y = [...y0];
  for (let n = 0; n <= soBuoc; n++) {
    out.push({ n, t, y: [...y] });
    if (n === soBuoc) break;
    const k1 = f(t, y);
    const k2 = f(t + h / 2, congVec(y, k1, h / 2));
    const k3 = f(t + h / 2, congVec(y, k2, h / 2));
    const k4 = f(t + h, congVec(y, k3, h));
    y = y.map((v, i) => v + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
    t = t0 + (n + 1) * h;
  }
  return out;
}

/** Ước lượng bậc chính xác p từ độ dốc hồi quy ln|e(h)| theo ln(h). */
export function bacHoiTuODE(hs: number[], errs: number[]): number {
  const pts: [number, number][] = [];
  for (let i = 0; i < hs.length; i++) {
    const h = hs[i]!;
    const e = errs[i]!;
    if (h > 0 && e > 1e-15 && Number.isFinite(e)) pts.push([Math.log(h), Math.log(e)]);
  }
  if (pts.length < 2) return Number.NaN;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let num = 0;
  let den = 0;
  for (const [x, y] of pts) {
    num += (x - mx) * (y - my);
    den += (x - mx) ** 2;
  }
  return den === 0 ? Number.NaN : num / den;
}
