/**
 * Logic minh hoạ chương 5 của Giải tích 2 (phần không gian): trường vectơ 3D, div và rot bằng sai phân,
 * mặt tham số, diện tích mặt, tích phân mặt loại một, thông lượng (loại hai),
 * tích phân bội ba trên hộp và quả cầu, lưu số dọc đường cong trong không gian.
 * Dùng để kiểm bằng số công thức Gauss–Ostrogradski và công thức Stokes.
 */
import { compile } from '../../../../lib/expr';
import type { Diem2, Diem3 } from './mat-cong';
import { tichPhanGL } from './truong-vecto';

export type Truong3 = (x: number, y: number, z: number) => Diem3;
export type Ham3 = (x: number, y: number, z: number) => number;

/** Mặt tham số r(u, v), (u, v) ∈ [u₀; u₁] × [v₀; v₁]; hướng của mặt là hướng của r_u × r_v. */
export interface MatThamSo {
  r: (u: number, v: number) => Diem3;
  u: Diem2;
  v: Diem2;
}

/** Đường cong trong không gian, hướng theo t tăng. */
export interface DuongCong3 {
  r: (t: number) => Diem3;
  t: Diem2;
}

export type Hop = [Diem2, Diem2, Diem2];

export function bienDichTruong3(P: string, Q: string, R: string): Truong3 {
  const f = [P, Q, R].map((s) => compile(s, ['x', 'y', 'z']));
  const chuan = (v: number) => (Number.isFinite(v) ? v : NaN);
  return (x, y, z) => [chuan(f[0]!({ x, y, z })), chuan(f[1]!({ x, y, z })), chuan(f[2]!({ x, y, z }))];
}

const cong = (a: Diem3, b: Diem3, k = 1): Diem3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const tich = (a: Diem3, b: Diem3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const tichCoHuong = (a: Diem3, b: Diem3): Diem3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Đạo hàm riêng của F theo biến thứ i (0: x, 1: y, 2: z). */
function daoHamTheo(F: Truong3, p: Diem3, i: number, h: number): Diem3 {
  const e: Diem3 = [0, 0, 0];
  e[i] = h;
  const a = F(...cong(p, e));
  const b = F(...cong(p, e, -1));
  return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)];
}

/** div F = P_x + Q_y + R_z. */
export function div3So(F: Truong3, p: Diem3, h = 1e-5): number {
  return daoHamTheo(F, p, 0, h)[0] + daoHamTheo(F, p, 1, h)[1] + daoHamTheo(F, p, 2, h)[2];
}

/** rot F = (R_y − Q_z, P_z − R_x, Q_x − P_y). */
export function rot3So(F: Truong3, p: Diem3, h = 1e-5): Diem3 {
  const dx = daoHamTheo(F, p, 0, h);
  const dy = daoHamTheo(F, p, 1, h);
  const dz = daoHamTheo(F, p, 2, h);
  return [dy[2] - dz[1], dz[0] - dx[2], dx[1] - dy[0]];
}

/** Vectơ pháp r_u × r_v tại (u, v) (sai phân trung tâm, bước tỉ lệ với cỡ miền tham số). */
function phapSo(S: MatThamSo, u: number, v: number): Diem3 {
  const hu = 1e-6 * (S.u[1] - S.u[0]);
  const hv = 1e-6 * (S.v[1] - S.v[0]);
  const a = S.r(u + hu, v);
  const b = S.r(u - hu, v);
  const c = S.r(u, v + hv);
  const d = S.r(u, v - hv);
  const ru: Diem3 = [(a[0] - b[0]) / (2 * hu), (a[1] - b[1]) / (2 * hu), (a[2] - b[2]) / (2 * hu)];
  const rv: Diem3 = [(c[0] - d[0]) / (2 * hv), (c[1] - d[1]) / (2 * hv), (c[2] - d[2]) / (2 * hv)];
  return tichCoHuong(ru, rv);
}

function tichPhanTrenMat(S: MatThamSo, g: (p: Diem3, N: Diem3) => number, n: number): number {
  return tichPhanGL((u) => tichPhanGL((v) => g(S.r(u, v), phapSo(S, u, v)), S.v[0], S.v[1], n), S.u[0], S.u[1], n);
}

/** Thông lượng ∬_S F · n dS = ∬ F(r(u, v)) · (r_u × r_v) du dv. */
export function thongLuongMat(F: Truong3, S: MatThamSo, n = 40): number {
  return tichPhanTrenMat(S, (p, N) => tich(F(...p), N), n);
}

/** Diện tích mặt ∬ ‖r_u × r_v‖ du dv. */
export function dienTichMat(S: MatThamSo, n = 40): number {
  return tichPhanTrenMat(S, (_p, N) => Math.hypot(...N), n);
}

/** Tích phân mặt loại một ∬_S f dS. */
export function tichPhanMatLoai1(f: Ham3, S: MatThamSo, n = 40): number {
  return tichPhanTrenMat(S, (p, N) => f(...p) * Math.hypot(...N), n);
}

/** Vectơ đơn vị theo góc cầu: θ đo từ trục Oz, φ quay quanh Oz từ trục Ox. */
export function phapTuyen(theta: number, phi: number): Diem3 {
  return [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
}

/** Hai vectơ đơn vị e₁, e₂ vuông góc với n = phapTuyen(θ, φ) và e₁ × e₂ = n. */
export function coSoTiepXuc(theta: number, phi: number): [Diem3, Diem3] {
  return [
    [Math.cos(theta) * Math.cos(phi), Math.cos(theta) * Math.sin(phi), -Math.sin(theta)],
    [-Math.sin(phi), Math.cos(phi), 0],
  ];
}

/** Đĩa tâm `tam`, bán kính R, pháp tuyến phapTuyen(θ, φ); tham số (ρ, α), r_ρ × r_α = ρ n. */
export function dia(tam: Diem3, R: number, theta: number, phi: number): MatThamSo {
  const [e1, e2] = coSoTiepXuc(theta, phi);
  return {
    r: (rho, a) => [0, 1, 2].map((i) => tam[i]! + rho * (Math.cos(a) * e1[i]! + Math.sin(a) * e2[i]!)) as Diem3,
    u: [0, R],
    v: [0, 2 * Math.PI],
  };
}

/** Biên của đĩa, định hướng phù hợp với pháp tuyến n theo quy tắc bàn tay phải. */
export function bienDia(tam: Diem3, R: number, theta: number, phi: number): DuongCong3 {
  const [e1, e2] = coSoTiepXuc(theta, phi);
  return {
    r: (t) => [0, 1, 2].map((i) => tam[i]! + R * (Math.cos(t) * e1[i]! + Math.sin(t) * e2[i]!)) as Diem3,
    t: [0, 2 * Math.PI],
  };
}

/** Mặt cầu tâm `tam` bán kính R, hướng ra ngoài; tham số u = θ ∈ [0; π], v = φ ∈ [0; 2π]. */
export function matCau(R: number, tam: Diem3 = [0, 0, 0]): MatThamSo {
  return {
    r: (th, ph) => [tam[0] + R * Math.sin(th) * Math.cos(ph), tam[1] + R * Math.sin(th) * Math.sin(ph), tam[2] + R * Math.cos(th)],
    u: [0, Math.PI],
    v: [0, 2 * Math.PI],
  };
}

/** Thông lượng ra ngoài qua sáu mặt của hộp [x₀; x₁] × [y₀; y₁] × [z₀; z₁]. */
export function thongLuongHop(F: Truong3, [[x0, x1], [y0, y1], [z0, z1]]: Hop, n = 20): number {
  const mat = (g: (a: number, b: number) => number, A: Diem2, B: Diem2) => tichPhanGL((a) => tichPhanGL((b) => g(a, b), B[0], B[1], n), A[0], A[1], n);
  const fx = mat((y, z) => F(x1, y, z)[0] - F(x0, y, z)[0], [y0, y1], [z0, z1]);
  const fy = mat((x, z) => F(x, y1, z)[1] - F(x, y0, z)[1], [x0, x1], [z0, z1]);
  const fz = mat((x, y) => F(x, y, z1)[2] - F(x, y, z0)[2], [x0, x1], [y0, y1]);
  return fx + fy + fz;
}

/** ∭ g dV trên hộp. */
export function tichPhanBoiBaHop(g: Ham3, [X, Y, Z]: Hop, n = 12): number {
  return tichPhanGL((x) => tichPhanGL((y) => tichPhanGL((z) => g(x, y, z), Z[0], Z[1], n), Y[0], Y[1], n), X[0], X[1], n);
}

/** ∭ g dV trên quả cầu tâm `tam` bán kính R (toạ độ cầu). */
export function tichPhanBoiBaCau(g: Ham3, R: number, tam: Diem3 = [0, 0, 0], n = 16): number {
  return tichPhanGL(
    (rho) =>
      tichPhanGL(
        (th) =>
          tichPhanGL(
            (ph) => g(tam[0] + rho * Math.sin(th) * Math.cos(ph), tam[1] + rho * Math.sin(th) * Math.sin(ph), tam[2] + rho * Math.cos(th)) * rho * rho * Math.sin(th),
            0,
            2 * Math.PI,
            n,
          ),
        0,
        Math.PI,
        n,
      ),
    0,
    R,
    n,
  );
}

/** ∮_C F · dr trong không gian (tổng theo dây cung, ngoại suy Richardson). */
export function luuSo3(F: Truong3, C: DuongCong3, n = 2000): number {
  const tong = (m: number) => {
    let s = 0;
    let p = C.r(C.t[0]);
    for (let i = 1; i <= m; i++) {
      const q = C.r(C.t[0] + ((C.t[1] - C.t[0]) * i) / m);
      const v = F((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
      s += v[0] * (q[0] - p[0]) + v[1] * (q[1] - p[1]) + v[2] * (q[2] - p[2]);
      p = q;
    }
    return s;
  };
  return (4 * tong(2 * n) - tong(n)) / 3;
}
