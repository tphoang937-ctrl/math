/**
 * Logic số cho các minh hoạ chương Tối ưu (Giải tích 2):
 * hướng giảm gradient, ngưỡng tốc độ học của hàm bậc hai, điểm tới hạn của f dọc đường cong tham số
 * (cực trị có điều kiện), ứng viên giá trị lớn nhất – nhỏ nhất trên miền đóng, bị chặn.
 * Đủ chính xác để minh hoạ và kiểm tra; không thay cho lời giải bằng tay.
 */
import type { Ham2, Diem2 } from './mat-cong';
import { gradientSo, hessianSo } from './vi-phan';

export type Gradient = (p: Diem2) => Diem2;

const chuan = (v: Diem2) => Math.hypot(v[0], v[1]);

/**
 * Quỹ đạo x_{k+1} = x_k − η ∇f(x_k), gồm cả điểm xuất phát.
 * Dừng sớm khi gradient gần 0 (đã tới điểm dừng) hoặc khi điểm chạy ra xa (phân kỳ).
 */
export function quyDaoGradient(
  grad: Gradient,
  x0: Diem2,
  eta: number,
  soBuoc: number,
  { nguongPhanKy = 1e6, tol = 1e-10 }: { nguongPhanKy?: number; tol?: number } = {},
): Diem2[] {
  const q: Diem2[] = [x0];
  let p = x0;
  for (let k = 0; k < soBuoc; k++) {
    const g = grad(p);
    if (!(chuan(g) >= tol)) break;
    p = [p[0] - eta * g[0], p[1] - eta * g[1]];
    q.push(p);
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || chuan(p) > nguongPhanKy) break;
  }
  return q;
}

export type TrangThaiQuyDao = 'hoi-tu' | 'phan-ky' | 'chua-xong';

export function trangThaiQuyDao(q: Diem2[], grad: Gradient, { nguongPhanKy = 1e6, tol = 1e-6 } = {}): TrangThaiQuyDao {
  const p = q[q.length - 1]!;
  if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || chuan(p) > nguongPhanKy) return 'phan-ky';
  return chuan(grad(p)) < tol ? 'hoi-tu' : 'chua-xong';
}

/** Hai trị riêng λ₁ ≤ λ₂ của ma trận đối xứng [[a, b], [b, c]]. */
export function triRiengDoiXung2(a: number, b: number, c: number): [number, number] {
  const tb = (a + c) / 2;
  const r = Math.hypot((a - c) / 2, b);
  return [tb - r, tb + r];
}

/** Với f = ½ xᵀHx (H xác định dương), hướng giảm gradient hội tụ khi và chỉ khi 0 < η < 2/λ_max. */
export function nguongTocDoHoc(a: number, b: number, c: number): number {
  return 2 / triRiengDoiXung2(a, b, c)[1];
}

export interface DiemToiHan {
  t: number;
  p: Diem2;
  f: number;
}

/** Tìm cực trị của hàm một biến φ trên [lo, hi] bằng lát cắt vàng (dau = 1: lớn nhất, −1: nhỏ nhất). */
function latCatVang(phi: (t: number) => number, lo: number, hi: number, dau: 1 | -1): number {
  const k = (Math.sqrt(5) - 1) / 2;
  let a = lo;
  let b = hi;
  let c = b - k * (b - a);
  let d = a + k * (b - a);
  let fc = dau * phi(c);
  let fd = dau * phi(d);
  for (let i = 0; i < 100 && b - a > 1e-12; i++) {
    if (fc > fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - k * (b - a);
      fc = dau * phi(c);
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + k * (b - a);
      fd = dau * phi(d);
    }
  }
  return (a + b) / 2;
}

/**
 * Các điểm cực trị địa phương của φ(t) = f(r(t)) với t thuộc khoảng mở (a; b), tức các điểm
 * mà đường mức của f tiếp xúc với đường cong r. Đường kín (kin = true) xét cả quanh t = a ≡ b.
 * Tìm bằng cách lấy mẫu dày rồi tinh chỉnh bằng lát cắt vàng.
 */
export function diemToiHanDocDuong(f: Ham2, r: (t: number) => Diem2, [a, b]: Diem2, kin: boolean, n = 720): DiemToiHan[] {
  const phi = (t: number) => {
    const p = r(t);
    return f(p[0], p[1]);
  };
  const h = (b - a) / n;
  const ts = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  const v = ts.map(phi);
  const out: DiemToiHan[] = [];
  for (let i = kin ? 0 : 1; i <= n - 1; i++) {
    const truoc = kin ? v[(i - 1 + n) % n]! : v[i - 1]!;
    const sau = kin ? v[(i + 1) % n]! : v[i + 1]!;
    const giua = v[i]!;
    if (![truoc, giua, sau].every(Number.isFinite)) continue;
    const lon = giua >= truoc && giua > sau;
    const nho = giua <= truoc && giua < sau;
    if (!lon && !nho) continue;
    let t = latCatVang(phi, ts[i]! - h, ts[i]! + h, lon ? 1 : -1);
    if (kin) t = a + ((((t - a) % (b - a)) + (b - a)) % (b - a));
    const p = r(t);
    out.push({ t, p, f: phi(t) });
  }
  return out;
}

/** |sin| của góc giữa hai vectơ: 0 khi cùng phương (∇f ∥ ∇g), 1 khi vuông góc. */
export function doLechSongSong(u: Diem2, v: Diem2): number {
  const nu = chuan(u);
  const nv = chuan(v);
  if (nu < 1e-12 || nv < 1e-12) return 0;
  return Math.abs(u[0] * v[1] - u[1] * v[0]) / (nu * nv);
}

/** Nhân tử λ khớp nhất cho ∇f ≈ λ∇g (chiếu ∇f lên ∇g). */
export function nhanTuLagrange(gf: Diem2, gg: Diem2): number {
  return (gf[0] * gg[0] + gf[1] * gg[1]) / (gg[0] * gg[0] + gg[1] * gg[1]);
}

export interface CanhMien {
  r: (t: number) => Diem2;
  t: Diem2;
  /** đường cong kín (không có đầu mút) */
  kin?: boolean;
}

export interface Mien {
  trong: (x: number, y: number) => boolean;
  khung: [Diem2, Diem2];
  canh: CanhMien[];
}

export type LoaiUngVien = 'trong' | 'bien' | 'dinh';

export interface UngVien {
  p: Diem2;
  f: number;
  loai: LoaiUngVien;
}

function trongHanToan(m: Mien, [x, y]: Diem2, e = 1e-6): boolean {
  return m.trong(x + e, y) && m.trong(x - e, y) && m.trong(x, y + e) && m.trong(x, y - e);
}

/** Điểm dừng của f nằm hẳn bên trong miền: giải ∇f = 0 bằng Newton từ một lưới điểm xuất phát. */
function diemDungBenTrong(f: Ham2, m: Mien, luoi = 12): Diem2[] {
  const [[x0, x1], [y0, y1]] = m.khung;
  const out: Diem2[] = [];
  for (let i = 0; i <= luoi; i++) {
    for (let j = 0; j <= luoi; j++) {
      let p: Diem2 = [x0 + ((x1 - x0) * i) / luoi, y0 + ((y1 - y0) * j) / luoi];
      if (!m.trong(p[0], p[1])) continue;
      let ok = false;
      for (let k = 0; k < 60; k++) {
        const g = gradientSo(f, p);
        if (chuan(g) < 1e-9) {
          ok = true;
          break;
        }
        const [[a, b], [, c]] = hessianSo(f, p);
        const det = a * c - b * b;
        if (Math.abs(det) < 1e-12) break;
        const dx = (c * g[0] - b * g[1]) / det;
        const dy = (a * g[1] - b * g[0]) / det;
        p = [p[0] - dx, p[1] - dy];
        if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) break;
      }
      if (!ok || !trongHanToan(m, p)) continue;
      if (out.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-5)) continue;
      out.push(p);
    }
  }
  return out;
}

/**
 * Quy trình tìm GTLN – GTNN của hàm liên tục trên miền đóng, bị chặn:
 * điểm dừng bên trong, điểm tới hạn trên từng cạnh của biên, các đỉnh (đầu mút cạnh); so sánh giá trị.
 */
export function ungVienGtln(f: Ham2, m: Mien): { ungVien: UngVien[]; lonNhat: UngVien; nhoNhat: UngVien } {
  const ungVien: UngVien[] = [];
  const them = (p: Diem2, loai: LoaiUngVien) => {
    if (ungVien.some((u) => Math.hypot(u.p[0] - p[0], u.p[1] - p[1]) < 1e-6)) return;
    ungVien.push({ p, f: f(p[0], p[1]), loai });
  };
  for (const c of m.canh) if (!c.kin) [c.r(c.t[0]), c.r(c.t[1])].forEach((p) => them(p, 'dinh'));
  for (const p of diemDungBenTrong(f, m)) them(p, 'trong');
  for (const c of m.canh) for (const d of diemToiHanDocDuong(f, c.r, c.t, !!c.kin)) them(d.p, 'bien');
  let lonNhat = ungVien[0]!;
  let nhoNhat = ungVien[0]!;
  for (const u of ungVien) {
    if (u.f > lonNhat.f + 1e-12) lonNhat = u;
    if (u.f < nhoNhat.f - 1e-12) nhoNhat = u;
  }
  return { ungVien, lonNhat, nhoNhat };
}
