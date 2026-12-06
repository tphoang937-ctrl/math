/**
 * Ma trận đối xứng, dạng toàn phương, SVD và PCA (số thực, dấu phẩy động).
 * Dùng cho các minh hoạ chương Không gian Euclid. Thư viện trị riêng tổng quát (ma trận bất kỳ)
 * không nằm ở đây: file này chỉ xử lý ma trận đối xứng và các phân tích dựng trên nó.
 */

export type V2 = [number, number];
type M = number[][];

const EPS = 1e-9;
const sach = (x: number) => (Math.abs(x) < 1e-12 ? 0 : x);

/* ---------------- Ma trận đối xứng 2×2 ---------------- */

export interface Pho2 {
  /** trị riêng, λ₁ ≥ λ₂ */
  lambda: [number, number];
  /** vectơ riêng đơn vị tương ứng; q₂ là q₁ quay 90° ngược chiều kim đồng hồ */
  q: [V2, V2];
  /** góc của q₁ so với trục hoành, trong (−π/2; π/2] */
  goc: number;
}

/** Phân tích phổ của A = [[a, b], [b, c]]: A = QΛQᵀ với Q là ma trận quay. */
export function phoDoiXung2(a: number, b: number, c: number): Pho2 {
  const tb = (a + c) / 2;
  const r = Math.hypot((a - c) / 2, b);
  // tan 2θ = 2b / (a − c); atan2 chọn đúng hướng ứng với trị riêng lớn
  let goc = r < EPS ? 0 : 0.5 * Math.atan2(2 * b, a - c);
  if (goc <= -Math.PI / 2 + 1e-12) goc += Math.PI;
  const q1: V2 = [Math.cos(goc), Math.sin(goc)];
  const q2: V2 = [-q1[1], q1[0]];
  return { lambda: [sach(tb + r), sach(tb - r)], q: [q1, q2], goc };
}

export type LoaiDangToanPhuong = 'xac-dinh-duong' | 'nua-xac-dinh-duong' | 'xac-dinh-am' | 'nua-xac-dinh-am' | 'khong-xac-dinh';

export const TEN_LOAI: Record<LoaiDangToanPhuong, string> = {
  'xac-dinh-duong': 'xác định dương',
  'nua-xac-dinh-duong': 'nửa xác định dương',
  'xac-dinh-am': 'xác định âm',
  'nua-xac-dinh-am': 'nửa xác định âm',
  'khong-xac-dinh': 'không xác định (đổi dấu)',
};

/** Phân loại dạng toàn phương theo dấu các trị riêng của ma trận đối xứng. */
export function phanLoaiTheoTriRieng(ls: number[], eps = EPS): LoaiDangToanPhuong {
  const duong = ls.filter((x) => x > eps).length;
  const am = ls.filter((x) => x < -eps).length;
  const n = ls.length;
  if (duong > 0 && am > 0) return 'khong-xac-dinh';
  if (duong === n) return 'xac-dinh-duong';
  if (am === n) return 'xac-dinh-am';
  if (am === 0 && duong > 0) return 'nua-xac-dinh-duong';
  if (duong === 0 && am > 0) return 'nua-xac-dinh-am';
  // mọi trị riêng bằng 0: dạng đồng nhất 0, coi là nửa xác định dương
  return 'nua-xac-dinh-duong';
}

/** Giá trị xᵀAx. */
export function giaTriDang(A: M, x: number[]): number {
  let s = 0;
  for (let i = 0; i < x.length; i++) for (let j = 0; j < x.length; j++) s += A[i]![j]! * x[i]! * x[j]!;
  return s;
}

/** Định thức bằng khử Gauss có chọn trụ (số thực). */
function dinhThucSo(A: M): number {
  const n = A.length;
  const b = A.map((h) => [...h]);
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(b[i]![c]!) > Math.abs(b[p]![c]!)) p = i;
    if (Math.abs(b[p]![c]!) < 1e-14) return 0;
    if (p !== c) {
      [b[p], b[c]] = [b[c]!, b[p]!];
      d = -d;
    }
    d *= b[c]![c]!;
    for (let i = c + 1; i < n; i++) {
      const k = b[i]![c]! / b[c]![c]!;
      for (let j = c; j < n; j++) b[i]![j]! -= k * b[c]![j]!;
    }
  }
  return d;
}

/** Các định thức con chính góc trái trên Δ₁, …, Δₙ. */
export function dinhThucConChinh(A: M): number[] {
  return A.map((_, k) => sach(dinhThucSo(A.slice(0, k + 1).map((h) => h.slice(0, k + 1)))));
}

/**
 * Tiêu chuẩn Sylvester (và Jacobi khi mọi Δₖ ≠ 0):
 * mọi Δₖ > 0 ⇔ xác định dương; (−1)ᵏΔₖ > 0 ⇔ xác định âm; mọi Δₖ ≠ 0 nhưng không theo hai mẫu trên ⇒ không xác định.
 * Có Δₖ = 0 thì tiêu chuẩn không kết luận.
 */
export function sylvester(A: M, eps = EPS): 'xac-dinh-duong' | 'xac-dinh-am' | 'khong-xac-dinh' | 'chua-ket-luan' {
  const d = dinhThucConChinh(A);
  if (d.some((x) => Math.abs(x) < eps)) return 'chua-ket-luan';
  if (d.every((x) => x > 0)) return 'xac-dinh-duong';
  if (d.every((x, k) => (k % 2 === 0 ? x < 0 : x > 0))) return 'xac-dinh-am';
  return 'khong-xac-dinh';
}

export interface DuongMuc {
  loai: 'elip' | 'hypebol' | 'cap-duong-thang' | 'rong';
  /** các nhánh (đường gấp khúc) của tập {x : xᵀAx = 1} */
  nhanh: V2[][];
  /** bán trục theo q₁, q₂ (chỉ với elip) */
  banTruc?: [number, number];
}

/**
 * Đường mức xᵀAx = 1 của A = [[a, b], [b, c]], vẽ trong hình vuông bán kính R.
 * Trong hệ trục chính y = Qᵀx: λ₁y₁² + λ₂y₂² = 1.
 */
export function duongMuc2(a: number, b: number, c: number, R = 5, soDiem = 160): DuongMuc {
  const { lambda: [l1, l2], q: [q1, q2] } = phoDoiXung2(a, b, c);
  const ve = (y1: number, y2: number): V2 => [y1 * q1[0] + y2 * q2[0], y1 * q1[1] + y2 * q2[1]];
  const gioiHan = R * 1.5;
  if (l1 > EPS && l2 > EPS) {
    const r1 = 1 / Math.sqrt(l1);
    const r2 = 1 / Math.sqrt(l2);
    const nhanh = Array.from({ length: soDiem + 1 }, (_, i) => {
      const t = (2 * Math.PI * i) / soDiem;
      return ve(r1 * Math.cos(t), r2 * Math.sin(t));
    });
    return { loai: 'elip', nhanh: [nhanh], banTruc: [r1, r2] };
  }
  if (l1 > EPS && l2 < -EPS) {
    const r1 = 1 / Math.sqrt(l1);
    const r2 = 1 / Math.sqrt(-l2);
    // |x| ≤ gioiHan ⇒ r₁cosh s ≤ gioiHan
    const S = Math.acosh(Math.max(1.0001, gioiHan / Math.min(r1, r2)));
    const mot = (dau: number) =>
      Array.from({ length: soDiem + 1 }, (_, i) => {
        const s = -S + (2 * S * i) / soDiem;
        return ve(dau * r1 * Math.cosh(s), r2 * Math.sinh(s));
      });
    return { loai: 'hypebol', nhanh: [mot(1), mot(-1)] };
  }
  if (l1 > EPS) {
    // λ₂ = 0: y₁ = ±1/√λ₁, hai đường thẳng song song với q₂
    const r1 = 1 / Math.sqrt(l1);
    const mot = (dau: number) => [ve(dau * r1, -gioiHan), ve(dau * r1, gioiHan)];
    return { loai: 'cap-duong-thang', nhanh: [mot(1), mot(-1)] };
  }
  return { loai: 'rong', nhanh: [] };
}

/* ---------------- Ma trận đối xứng n×n: phương pháp quay Jacobi ---------------- */

/**
 * Trị riêng và cơ sở trực chuẩn gồm vectơ riêng của ma trận đối xứng A (định lý phổ): A = QΛQᵀ.
 * Trị riêng xếp giảm dần; cột thứ i của Q ứng với lambda[i].
 */
export function triRiengDoiXung(A: M): { lambda: number[]; Q: M } {
  const n = A.length;
  const a = A.map((h) => [...h]);
  const V: M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let vong = 0; vong < 100; vong++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i]![j]! ** 2;
    if (off < 1e-24) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        const apq = a[p]![q]!;
        if (Math.abs(apq) < 1e-300) continue;
        const theta = (a[q]![q]! - a[p]![p]!) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k]![p]!;
          const akq = a[k]![q]!;
          a[k]![p] = c * akp - s * akq;
          a[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p]![k]!;
          const aqk = a[q]![k]!;
          a[p]![k] = c * apk - s * aqk;
          a[q]![k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k]![p]!;
          const vkq = V[k]![q]!;
          V[k]![p] = c * vkp - s * vkq;
          V[k]![q] = s * vkp + c * vkq;
        }
      }
  }
  const thuTu = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[j]![j]! - a[i]![i]!);
  return {
    lambda: thuTu.map((i) => sach(a[i]![i]!)),
    Q: V.map((h) => thuTu.map((i) => h[i]!)),
  };
}

/* ---------------- SVD ---------------- */

export interface Svd2 {
  U: M;
  sigma: [number, number];
  V: M;
  /** góc quay của V (v₁ = (cos, sin)) */
  gocV: number;
  /** góc của u₁ */
  gocU: number;
  /** true nếu U = R(gocU)·diag(1, −1), tức là M đảo hướng (det M < 0) */
  lat: boolean;
}

const quay = (g: number): M => [
  [Math.cos(g), -Math.sin(g)],
  [Math.sin(g), Math.cos(g)],
];
const nhan2 = (p: M, q: M): M => [
  [p[0]![0]! * q[0]![0]! + p[0]![1]! * q[1]![0]!, p[0]![0]! * q[0]![1]! + p[0]![1]! * q[1]![1]!],
  [p[1]![0]! * q[0]![0]! + p[1]![1]! * q[1]![0]!, p[1]![0]! * q[0]![1]! + p[1]![1]! * q[1]![1]!],
];

/** SVD của ma trận 2×2: M = UΣVᵀ, V là phép quay, U là phép quay (có thể kèm một phép lật). */
export function svd2(Mx: M): Svd2 {
  const [[a, b], [c, d]] = Mx as [[number, number], [number, number]];
  // MᵀM = [[a²+c², ab+cd], [ab+cd, b²+d²]]
  const p = phoDoiXung2(a * a + c * c, a * b + c * d, b * b + d * d);
  const [v1, v2] = p.q;
  const s1 = Math.sqrt(Math.max(0, p.lambda[0]));
  const s2 = Math.sqrt(Math.max(0, p.lambda[1]));
  const Mv = (v: V2): V2 => [a * v[0] + b * v[1], c * v[0] + d * v[1]];
  let u1: V2 = s1 > EPS ? (Mv(v1).map((x) => x / s1) as V2) : [1, 0];
  const n1 = Math.hypot(...u1);
  u1 = [u1[0] / n1, u1[1] / n1];
  let u2: V2;
  if (s2 > EPS * Math.max(1, s1)) {
    u2 = Mv(v2).map((x) => x / s2) as V2;
    // trực giao hoá lại để chống sai số làm tròn
    const k = u2[0] * u1[0] + u2[1] * u1[1];
    u2 = [u2[0] - k * u1[0], u2[1] - k * u1[1]];
    const n2 = Math.hypot(...u2);
    u2 = [u2[0] / n2, u2[1] / n2];
  } else u2 = [-u1[1], u1[0]];
  const lat = u1[0] * u2[1] - u1[1] * u2[0] < 0;
  return {
    U: [
      [u1[0], u2[0]],
      [u1[1], u2[1]],
    ],
    sigma: [s1, s2 > EPS * Math.max(1, s1) ? s2 : 0],
    V: [
      [v1[0], v2[0]],
      [v1[1], v2[1]],
    ],
    gocV: p.goc,
    gocU: Math.atan2(u1[1], u1[0]),
    lat,
  };
}

/**
 * Ma trận của phép biến đổi "đi được t bước" trong M = U·Σ·Vᵀ, t ∈ [0; 3]:
 * [0; 1] quay Vᵀ dần, [1; 2] co giãn Σ dần, [2; 3] lật (nếu có) rồi quay U dần.
 */
export function buocSvd2(s: Svd2, t: number): M {
  const tt = Math.min(3, Math.max(0, t));
  if (tt <= 1) return quay(-s.gocV * tt);
  const Vt = quay(-s.gocV);
  const k = Math.min(1, tt - 1);
  const Sig: M = [
    [1 + (s.sigma[0] - 1) * k, 0],
    [0, 1 + (s.sigma[1] - 1) * k],
  ];
  if (tt <= 2) return nhan2(Sig, Vt);
  const r = tt - 2;
  const lat: M = [
    [1, 0],
    [0, s.lat ? 1 - 2 * Math.min(1, 2 * r) : 1],
  ];
  const goc = s.lat ? s.gocU * Math.max(0, 2 * r - 1) : s.gocU * r;
  return nhan2(quay(goc), nhan2(lat, nhan2(Sig, Vt)));
}

export interface Svd {
  /** m×r, cột trực chuẩn (r = min(m, n)) */
  U: M;
  sigma: number[];
  /** n×r, cột trực chuẩn */
  V: M;
}

/** Bổ sung cột trực chuẩn cho các vị trí `thieu` (Gram–Schmidt với các vectơ đơn vị chính tắc). */
function boSungTrucChuan(cot: (number[] | null)[], m: number): number[][] {
  const kq: number[][] = [];
  const co = cot.filter((x): x is number[] => x !== null);
  let e = 0;
  return cot.map((x) => {
    if (x) return x;
    for (; e < m; e++) {
      let w: number[] = Array.from({ length: m }, (_, i) => (i === e ? 1 : 0));
      for (const u of [...co, ...kq]) {
        const k = u.reduce((s, ui, i) => s + ui * w[i]!, 0);
        w = w.map((wi, i) => wi - k * u[i]!);
      }
      const n = Math.hypot(...w);
      if (n > 1e-6) {
        e++;
        const u = w.map((wi) => wi / n);
        kq.push(u);
        return u;
      }
    }
    throw new Error('Không bổ sung được cơ sở trực chuẩn');
  });
}

/** SVD rút gọn A = U Σ Vᵀ (A cỡ m×n), qua trị riêng của AᵀA (hoặc AAᵀ nếu m < n). */
export function svd(A: M): Svd {
  const m = A.length;
  const n = A[0]!.length;
  if (m < n) {
    const t = svd(A[0]!.map((_, j) => A.map((h) => h[j]!)));
    return { U: t.V, sigma: t.sigma, V: t.U };
  }
  const AtA = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => A.reduce((s, h) => s + h[i]! * h[j]!, 0)));
  const { lambda, Q } = triRiengDoiXung(AtA);
  const sigma = lambda.map((l) => Math.sqrt(Math.max(0, l)));
  const tol = 1e-9 * Math.max(1, sigma[0] ?? 0);
  const cotU = sigma.map((s, k) => {
    if (s <= tol) return null;
    return A.map((h) => h.reduce((t, x, j) => t + x * Q[j]![k]!, 0) / s);
  });
  const U = boSungTrucChuan(cotU, m);
  return {
    U: Array.from({ length: m }, (_, i) => U.map((u) => u[i]!)),
    sigma: sigma.map((s) => (s <= tol ? 0 : s)),
    V: Q,
  };
}

/** Xấp xỉ hạng k: Aₖ = σ₁u₁v₁ᵀ + … + σₖuₖvₖᵀ. */
export function xapXiHangK(s: Svd, k: number): M {
  const m = s.U.length;
  const n = s.V.length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let t = 0;
      for (let l = 0; l < Math.min(k, s.sigma.length); l++) t += s.sigma[l]! * s.U[i]![l]! * s.V[j]![l]!;
      return t;
    }),
  );
}

/** ‖A − Aₖ‖_F / ‖A‖_F = √(σₖ₊₁² + …) / √(σ₁² + …). */
export function saiSoTuongDoi(sigma: number[], k: number): number {
  const tong = sigma.reduce((s, x) => s + x * x, 0);
  if (tong === 0) return 0;
  return Math.sqrt(sigma.slice(k).reduce((s, x) => s + x * x, 0) / tong);
}

/* ---------------- PCA trong mặt phẳng ---------------- */

export interface Pca2 {
  tam: V2;
  /** ma trận hiệp phương sai mẫu (chia n − 1) */
  S: [V2, V2];
  lambda: [number, number];
  huong: [V2, V2];
  /** tỉ lệ phương sai giải thích bởi thành phần chính thứ nhất */
  tiLe: number;
}

export function pca2(diem: V2[]): Pca2 {
  const n = diem.length;
  const tam: V2 = [diem.reduce((s, p) => s + p[0], 0) / n, diem.reduce((s, p) => s + p[1], 0) / n];
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const [x, y] of diem) {
    const dx = x - tam[0];
    const dy = y - tam[1];
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  const k = Math.max(1, n - 1);
  const S: [V2, V2] = [
    [sxx / k, sxy / k],
    [sxy / k, syy / k],
  ];
  const p = phoDoiXung2(S[0][0], S[0][1], S[1][1]);
  const tong = p.lambda[0] + p.lambda[1];
  return { tam, S, lambda: p.lambda, huong: p.q, tiLe: tong > 0 ? p.lambda[0] / tong : 0 };
}

/** Phương sai mẫu của hình chiếu các điểm lên hướng đơn vị w: wᵀSw. */
export function phuongSaiTheoHuong(diem: V2[], w: V2): number {
  const { S } = pca2(diem);
  return giaTriDang(S, w);
}
