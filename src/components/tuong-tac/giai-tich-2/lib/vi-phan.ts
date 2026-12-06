/**
 * Logic số cho các minh hoạ phép tính vi phân hàm hai biến (Giải tích 2, chương 2).
 * Đạo hàm tính bằng sai phân trung tâm: đủ chính xác để minh hoạ, không thay cho tính tay.
 */
import type { Ham2, Diem2 } from './mat-cong';

export type MaTran2 = [[number, number], [number, number]];

/** ∂f/∂x (i = 0) hoặc ∂f/∂y (i = 1) tại p, sai phân trung tâm. */
export function daoHamRiengSo(f: Ham2, p: Diem2, i: 0 | 1, h = 1e-5): number {
  const [x, y] = p;
  return i === 0 ? (f(x + h, y) - f(x - h, y)) / (2 * h) : (f(x, y + h) - f(x, y - h)) / (2 * h);
}

export function gradientSo(f: Ham2, p: Diem2, h = 1e-5): Diem2 {
  return [daoHamRiengSo(f, p, 0, h), daoHamRiengSo(f, p, 1, h)];
}

/** Đạo hàm theo hướng vectơ u (tự chuẩn hoá về độ dài 1). */
export function daoHamTheoHuongSo(f: Ham2, p: Diem2, u: Diem2, h = 1e-5): number {
  const n = Math.hypot(u[0], u[1]);
  const [a, b] = [u[0] / n, u[1] / n];
  return (f(p[0] + h * a, p[1] + h * b) - f(p[0] - h * a, p[1] - h * b)) / (2 * h);
}

/**
 * max theo mọi hướng u (‖u‖ = 1) của |f(p + ρu) − f(p) − g·ρu| / ρ.
 * f khả vi tại p với gradient g khi và chỉ khi đại lượng này → 0 khi ρ → 0.
 */
export function saiSoTuyenTinhMax(f: Ham2, p: Diem2, g: Diem2, rho: number, n = 360): number {
  const f0 = f(p[0], p[1]);
  let m = 0;
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    const u = [Math.cos(t), Math.sin(t)];
    const v = f(p[0] + rho * u[0]!, p[1] + rho * u[1]!) - f0 - rho * (g[0] * u[0]! + g[1] * u[1]!);
    m = Math.max(m, Math.abs(v) / rho);
  }
  return m;
}

/** Ma trận Hesse bằng sai phân trung tâm cấp hai. */
export function hessianSo(f: Ham2, p: Diem2, h = 1e-4): MaTran2 {
  const [x, y] = p;
  const f0 = f(x, y);
  const fxx = (f(x + h, y) - 2 * f0 + f(x - h, y)) / (h * h);
  const fyy = (f(x, y + h) - 2 * f0 + f(x, y - h)) / (h * h);
  const fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);
  return [
    [fxx, fxy],
    [fxy, fyy],
  ];
}

/** Đa thức Taylor bậc 1 hoặc 2 của f tại p (đạo hàm lấy bằng sai phân). */
export function taylor(f: Ham2, p: Diem2, bac: 1 | 2): Ham2 {
  const f0 = f(p[0], p[1]);
  const g = gradientSo(f, p);
  const H = bac === 2 ? hessianSo(f, p) : null;
  return (x, y) => {
    const dx = x - p[0];
    const dy = y - p[1];
    let v = f0 + g[0] * dx + g[1] * dy;
    if (H) v += 0.5 * (H[0][0] * dx * dx + 2 * H[0][1] * dx * dy + H[1][1] * dy * dy);
    return v;
  };
}

export type LoaiDiemDung = 'cuc-tieu' | 'cuc-dai' | 'yen-ngua' | 'chua-ket-luan';

/** Phân loại điểm dừng theo A = f_xx, B = f_xy, C = f_yy (Δ = AC − B²). */
export function phanLoaiDiemDung(A: number, B: number, C: number, tol = 1e-9): LoaiDiemDung {
  const d = A * C - B * B;
  if (Math.abs(d) <= tol) return 'chua-ket-luan';
  if (d < 0) return 'yen-ngua';
  return A > 0 ? 'cuc-tieu' : 'cuc-dai';
}

/** Chiếu p lên đường mức F = c bằng phương pháp Newton theo hướng gradient. */
export function chieuLenDuongMuc(F: Ham2, p: Diem2, c = 0, lap = 50): Diem2 {
  let [x, y] = p;
  for (let k = 0; k < lap; k++) {
    const v = F(x, y) - c;
    if (Math.abs(v) < 1e-13) break;
    const [gx, gy] = gradientSo(F, [x, y], 1e-6);
    const n2 = gx * gx + gy * gy;
    if (!(n2 > 1e-14)) break;
    x -= (v * gx) / n2;
    y -= (v * gy) / n2;
  }
  return [x, y];
}

/** Hệ số góc tiếp tuyến của đường F(x, y) = 0 tại p: y' = −F_x / F_y; NaN khi F_y ≈ 0. */
export function heSoGocHamAn(F: Ham2, p: Diem2, tol = 1e-6): number {
  const [fx, fy] = gradientSo(F, p);
  if (Math.abs(fy) < tol) return NaN;
  return -fx / fy;
}

/** dz/dt của z = f(r(t)): tính số trực tiếp và theo quy tắc dây chuyền f_x x' + f_y y'. */
export function daoHamDocDuong(
  f: Ham2,
  r: (t: number) => Diem2,
  r1: (t: number) => Diem2,
  t: number,
  h = 1e-5,
): { so: number; congThuc: number; thanhPhan: Diem2 } {
  const a = r(t + h);
  const b = r(t - h);
  const so = (f(a[0], a[1]) - f(b[0], b[1])) / (2 * h);
  const g = gradientSo(f, r(t));
  const v = r1(t);
  const thanhPhan: Diem2 = [g[0] * v[0], g[1] * v[1]];
  return { so, congThuc: thanhPhan[0] + thanhPhan[1], thanhPhan };
}

/** Hệ số góc một phía (f(p + hu) − f(p))/h theo vectơ đơn vị u. */
function thuongMotPhia(f: Ham2, p: Diem2, u: Diem2, h: number): number {
  return (f(p[0] + h * u[0], p[1] + h * u[1]) - f(p[0], p[1])) / h;
}

/**
 * Đạo hàm riêng theo x (i = 0) hoặc y (i = 1) tại p có tồn tại không (kiểm bằng số):
 * hệ số góc phải và trái phải hữu hạn và gần nhau. Sai phân trung tâm che mất chỗ gãy
 * (đỉnh nón cho "đạo hàm" 0), nên phải so hai phía trước khi tin nó.
 */
export function daoHamRiengTonTaiSo(f: Ham2, p: Diem2, i: 0 | 1, h = 1e-5, tol = 1e-3): boolean {
  const e: Diem2 = i === 0 ? [1, 0] : [0, 1];
  const phai = thuongMotPhia(f, p, e, h);
  const trai = -thuongMotPhia(f, p, [-e[0], -e[1]], h);
  return Number.isFinite(phai) && Number.isFinite(trai) && Math.abs(phai - trai) <= tol * Math.max(1, Math.abs(phai));
}

/**
 * f có khả vi tại p không (kiểm bằng số): theo 16 hướng u, hệ số góc một phía phải khớp ∇f·u.
 * Bắt được cả hàm có đủ đạo hàm riêng mà không khả vi (xy/√(x² + y²) tại gốc).
 */
export function khaViSo(f: Ham2, p: Diem2, h = 1e-5, tol = 1e-3): boolean {
  if (!daoHamRiengTonTaiSo(f, p, 0, h, tol) || !daoHamRiengTonTaiSo(f, p, 1, h, tol)) return false;
  const g = gradientSo(f, p, h);
  const thang = Math.max(1, Math.hypot(g[0], g[1]));
  for (let k = 0; k < 16; k++) {
    const t = (2 * Math.PI * k) / 16;
    const u: Diem2 = [Math.cos(t), Math.sin(t)];
    const d = thuongMotPhia(f, p, u, h);
    if (!Number.isFinite(d) || Math.abs(d - (g[0] * u[0] + g[1] * u[1])) > tol * thang) return false;
  }
  return true;
}

/**
 * Đạo hàm theo hướng u theo định nghĩa lim_{t→0} (f(p + tu) − f(p))/t (hai phía), dùng được cả khi f không khả vi.
 * NaN nếu hai phía khác nhau (giới hạn không tồn tại, như đỉnh nón).
 */
export function daoHamTheoHuongDinhNghiaSo(f: Ham2, p: Diem2, u: Diem2, h = 1e-6, tol = 1e-3): number {
  const n = Math.hypot(u[0], u[1]);
  const e: Diem2 = [u[0] / n, u[1] / n];
  const phai = thuongMotPhia(f, p, e, h);
  const trai = -thuongMotPhia(f, p, [-e[0], -e[1]], h);
  if (!Number.isFinite(phai) || !Number.isFinite(trai) || Math.abs(phai - trai) > tol * Math.max(1, Math.abs(phai))) return NaN;
  return (phai + trai) / 2;
}
