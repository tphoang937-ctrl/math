/**
 * Giải hệ phương trình đại số tuyến tính bằng số thực máy (chương 3 môn Giải tích số).
 * Hàm thuần, có test ở tests/unit/giai-tich-so/he-tuyen-tinh.test.ts.
 * (Môn Đại số tuyến tính có bản khử Gauss bằng phân số đúng; ở đây cần số dấu phẩy động để thấy sai số.)
 */
import { lamTronCoNghia } from './sai-so';

export type Vec = number[];
export type Mat = number[][];

const saoChep = (A: Mat): Mat => A.map((h) => [...h]);
const donVi = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

export function nhanMV(A: Mat, x: Vec): Vec {
  return A.map((h) => h.reduce((s, a, j) => s + a * x[j]!, 0));
}

export function nhanMM(A: Mat, B: Mat): Mat {
  return A.map((h) => B[0]!.map((_, j) => h.reduce((s, a, k) => s + a * B[k]![j]!, 0)));
}

export const chuyenVi = (A: Mat): Mat => A[0]!.map((_, j) => A.map((h) => h[j]!));

// ---------------------------------------------------------------- khử Gauss

/** khong: không đổi hàng; cot: trụ một phần theo cột; toan-phan: trụ tối đại; ty-le: trụ theo cột có tỷ lệ. */
export type ChonTru = 'khong' | 'cot' | 'toan-phan' | 'ty-le';

export interface BuocKhu {
  /** bước thứ k (khử cột k của khối còn lại) */
  k: number;
  /** chỉ số hàng (trong ma trận ban đầu của bước) và cột được chọn làm trụ */
  hangTru: number;
  cotTru: number;
  tru: number;
  /** hệ số nhân mᵢ = aᵢₖ / aₖₖ của các hàng dưới trụ (theo thứ tự hàng sau khi đổi chỗ) */
  heSo: number[];
  /** ma trận bổ sung [A | b] sau bước này (cột đã đổi theo thuTuAn) */
  maTran: Mat;
  /** thuTuAn[j] = chỉ số ẩn ban đầu ở cột j */
  thuTuAn: number[];
}

/**
 * Khử Gauss rồi thế ngược. Với `t` cho trước, mọi phép tính được làm tròn tới t chữ số có nghĩa
 * (mô phỏng máy tính t chữ số). Trả x = null nếu gặp trụ bằng 0 (ma trận suy biến hoặc không chọn trụ).
 */
export function khuGauss(A: Mat, b: Vec, opts: { tru?: ChonTru; t?: number } = {}): { buoc: BuocKhu[]; x: Vec | null; thuTuAn: number[] } {
  const tru = opts.tru ?? 'cot';
  const r = opts.t ? (v: number) => lamTronCoNghia(v, opts.t!) : (v: number) => v;
  const n = A.length;
  const M = A.map((h, i) => [...h.map(r), r(b[i]!)]);
  const thuTuAn = Array.from({ length: n }, (_, j) => j);
  const tyLe = A.map((h) => Math.max(...h.map(Math.abs)));
  const buoc: BuocKhu[] = [];
  const TOL = Number.EPSILON ** 2 * Math.max(1, ...A.flat().map(Math.abs)); // chỉ coi trụ "bằng 0" thật sự là suy biến
  for (let k = 0; k < n; k++) {
    let p = k;
    let q = k;
    if (tru === 'cot') {
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i]![k]!) > Math.abs(M[p]![k]!)) p = i;
    } else if (tru === 'ty-le') {
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i]![k]!) / tyLe[i]! > Math.abs(M[p]![k]!) / tyLe[p]!) p = i;
    } else if (tru === 'toan-phan') {
      for (let i = k; i < n; i++) for (let j = k; j < n; j++) if (Math.abs(M[i]![j]!) > Math.abs(M[p]![q]!)) [p, q] = [i, j];
    }
    if (Math.abs(M[p]![q]!) <= TOL) return { buoc, x: null, thuTuAn };
    if (p !== k) {
      [M[p], M[k]] = [M[k]!, M[p]!];
      [tyLe[p], tyLe[k]] = [tyLe[k]!, tyLe[p]!];
    }
    if (q !== k) {
      for (const h of M) [h[q], h[k]] = [h[k]!, h[q]!];
      [thuTuAn[q], thuTuAn[k]] = [thuTuAn[k]!, thuTuAn[q]!];
    }
    if (k === n - 1) break;
    const akk = M[k]![k]!;
    const heSo: number[] = [];
    for (let i = k + 1; i < n; i++) {
      const m = r(M[i]![k]! / akk);
      heSo.push(m);
      M[i]![k] = 0;
      for (let j = k + 1; j <= n; j++) M[i]![j] = r(M[i]![j]! - r(m * M[k]![j]!));
    }
    buoc.push({ k, hangTru: p, cotTru: q, tru: akk, heSo, maTran: saoChep(M), thuTuAn: [...thuTuAn] });
  }
  const y = theNguoc(
    M.map((h) => h.slice(0, n)),
    M.map((h) => h[n]!),
    opts.t,
  );
  const x = new Array<number>(n);
  thuTuAn.forEach((an, j) => (x[an] = y[j]!));
  return { buoc, x, thuTuAn };
}

/** Thế ngược cho hệ tam giác trên Ux = y. */
export function theNguoc(U: Mat, y: Vec, t?: number): Vec {
  const r = t ? (v: number) => lamTronCoNghia(v, t) : (v: number) => v;
  const n = U.length;
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = y[i]!;
    for (let j = i + 1; j < n; j++) s = r(s - r(U[i]![j]! * x[j]!));
    x[i] = r(s / U[i]![i]!);
  }
  return x;
}

/** Thế xuôi cho hệ tam giác dưới Ly = b. */
export function theXuoi(L: Mat, b: Vec, t?: number): Vec {
  const r = t ? (v: number) => lamTronCoNghia(v, t) : (v: number) => v;
  const y: number[] = [];
  L.forEach((h, i) => {
    let s = b[i]!;
    for (let j = 0; j < i; j++) s = r(s - r(h[j]! * y[j]!));
    y.push(r(s / h[i]!));
  });
  return y;
}

// ---------------------------------------------------------------- LU, Cholesky, Thomas

export interface BuocLU {
  loai: 'u' | 'l';
  i: number;
  j: number;
  giaTri: number;
}

/**
 * Phân tích Doolittle A = LU (L tam giác dưới có đường chéo 1). Điền lần lượt hàng k của U rồi cột k của L:
 * uₖⱼ = aₖⱼ − Σ lₖₛuₛⱼ, lᵢₖ = (aᵢₖ − Σ lᵢₛuₛₖ)/uₖₖ. Trả null khi gặp uₖₖ = 0.
 */
export function phanTichLU(A: Mat): { L: Mat; U: Mat; buoc: BuocLU[] } | null {
  const n = A.length;
  const L = donVi(n);
  const U = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const buoc: BuocLU[] = [];
  for (let k = 0; k < n; k++) {
    for (let j = k; j < n; j++) {
      let s = A[k]![j]!;
      for (let p = 0; p < k; p++) s -= L[k]![p]! * U[p]![j]!;
      U[k]![j] = s;
      buoc.push({ loai: 'u', i: k, j, giaTri: s });
    }
    if (Math.abs(U[k]![k]!) < 1e-14) return null;
    for (let i = k + 1; i < n; i++) {
      let s = A[i]![k]!;
      for (let p = 0; p < k; p++) s -= L[i]![p]! * U[p]![k]!;
      L[i]![k] = s / U[k]![k]!;
      buoc.push({ loai: 'l', i, j: k, giaTri: L[i]![k]! });
    }
  }
  return { L, U, buoc };
}

/** PA = LU với chọn trụ theo cột. P[i] = chỉ số hàng của A nằm ở hàng i của PA. */
export function phanTichPLU(A: Mat): { P: number[]; L: Mat; U: Mat } | null {
  const n = A.length;
  const U = saoChep(A);
  const L = donVi(n);
  const P = Array.from({ length: n }, (_, i) => i);
  const TOL = Number.EPSILON ** 2 * Math.max(1, ...A.flat().map(Math.abs));
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(U[i]![k]!) > Math.abs(U[p]![k]!)) p = i;
    if (Math.abs(U[p]![k]!) <= TOL) return null;
    if (p !== k) {
      [U[p], U[k]] = [U[k]!, U[p]!];
      [P[p], P[k]] = [P[k]!, P[p]!];
      for (let j = 0; j < k; j++) [L[p]![j], L[k]![j]] = [L[k]![j]!, L[p]![j]!];
    }
    for (let i = k + 1; i < n; i++) {
      const m = U[i]![k]! / U[k]![k]!;
      L[i]![k] = m;
      for (let j = k; j < n; j++) U[i]![j] = U[i]![j]! - m * U[k]![j]!;
    }
  }
  return { P, L, U };
}

export function giaiLU(L: Mat, U: Mat, b: Vec): Vec {
  return theNguoc(U, theXuoi(L, b));
}

/** Phân tích Cholesky A = LLᵀ; null nếu A không xác định dương. */
export function cholesky(A: Mat): Mat | null {
  const n = A.length;
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let j = 0; j < n; j++) {
    let s = A[j]![j]!;
    for (let k = 0; k < j; k++) s -= L[j]![k]! ** 2;
    if (s <= 0) return null;
    L[j]![j] = Math.sqrt(s);
    for (let i = j + 1; i < n; i++) {
      let t = A[i]![j]!;
      for (let k = 0; k < j; k++) t -= L[i]![k]! * L[j]![k]!;
      L[i]![j] = t / L[j]![j]!;
    }
  }
  return L;
}

/**
 * Thuật toán Thomas (đuổi) cho hệ ba đường chéo aᵢxᵢ₋₁ + bᵢxᵢ + cᵢxᵢ₊₁ = dᵢ (a₀, cₙ₋₁ bỏ qua).
 */
export function thomas(a: Vec, b: Vec, c: Vec, d: Vec): Vec {
  const n = b.length;
  const cp = new Array<number>(n).fill(0);
  const dp = new Array<number>(n).fill(0);
  cp[0] = c[0]! / b[0]!;
  dp[0] = d[0]! / b[0]!;
  for (let i = 1; i < n; i++) {
    const m = b[i]! - a[i]! * cp[i - 1]!;
    cp[i] = c[i]! / m;
    dp[i] = (d[i]! - a[i]! * dp[i - 1]!) / m;
  }
  const x = new Array<number>(n).fill(0);
  x[n - 1] = dp[n - 1]!;
  for (let i = n - 2; i >= 0; i--) x[i] = dp[i]! - cp[i]! * x[i + 1]!;
  return x;
}

// ---------------------------------------------------------------- định thức, nghịch đảo

export function dinhThuc(A: Mat): number {
  const r = phanTichPLU(A);
  if (!r) return 0;
  let det = 1;
  r.U.forEach((h, i) => (det *= h[i]!));
  // dấu của hoán vị
  const P = [...r.P];
  for (let i = 0; i < P.length; i++)
    while (P[i] !== i) {
      const j = P[i]!;
      [P[i], P[j]] = [P[j]!, P[i]!];
      det = -det;
    }
  return det;
}

export function nghichDao(A: Mat): Mat | null {
  const r = phanTichPLU(A);
  if (!r) return null;
  const n = A.length;
  const cot = Array.from({ length: n }, (_, j) => giaiLU(r.L, r.U, r.P.map((p) => (p === j ? 1 : 0))));
  return chuyenVi(cot);
}

// ---------------------------------------------------------------- chuẩn, số điều kiện

export type LoaiChuan = 1 | 2 | 'vc';

export function chuanVecto(x: Vec, p: LoaiChuan): number {
  if (p === 1) return x.reduce((s, v) => s + Math.abs(v), 0);
  if (p === 2) return Math.hypot(...x);
  return Math.max(...x.map(Math.abs));
}

/** Trị riêng của ma trận đối xứng bằng phương pháp quay Jacobi (vòng quét cổ điển). */
export function triRiengDoiXung(S: Mat): number[] {
  const A = saoChep(S);
  const n = A.length;
  for (let vong = 0; vong < 100; vong++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i]![j]! ** 2;
    if (off < 1e-26) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p]![q]!) < 1e-300) continue;
        const theta = (A[q]![q]! - A[p]![p]!) / (2 * A[p]![q]!);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k]![p]!;
          const akq = A[k]![q]!;
          A[k]![p] = c * akp - s * akq;
          A[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p]![k]!;
          const aqk = A[q]![k]!;
          A[p]![k] = c * apk - s * aqk;
          A[q]![k] = s * apk + c * aqk;
        }
      }
  }
  return A.map((h, i) => h[i]!);
}

export function chuanMaTran(A: Mat, p: LoaiChuan): number {
  if (p === 'vc') return Math.max(...A.map((h) => h.reduce((s, v) => s + Math.abs(v), 0)));
  if (p === 1) return chuanMaTran(chuyenVi(A), 'vc');
  return Math.sqrt(Math.max(0, ...triRiengDoiXung(nhanMM(chuyenVi(A), A))));
}

/** κ(A) = ‖A‖·‖A⁻¹‖; ∞ nếu A suy biến. */
export function soDieuKien(A: Mat, p: LoaiChuan): number {
  const B = nghichDao(A);
  if (!B) return Infinity;
  return chuanMaTran(A, p) * chuanMaTran(B, p);
}

export function hilbert(n: number): Mat {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)));
}

/** Bán kính phổ ρ(B) theo công thức Gelfand ρ = lim ‖Bᵏ‖^(1/k), k = 2^40 (bình phương lặp, chuẩn hoá để khỏi tràn số). */
export function banKinhPho(B: Mat): number {
  let M = saoChep(B);
  let logS = 0;
  const m = 40;
  for (let i = 0; i < m; i++) {
    const c = chuanMaTran(M, 'vc');
    if (c === 0) return 0;
    M = M.map((h) => h.map((v) => v / c));
    logS += Math.log(c);
    M = nhanMM(M, M);
    logS *= 2;
  }
  const c = chuanMaTran(M, 'vc');
  if (c === 0) return 0;
  return Math.exp((logS + Math.log(c)) / 2 ** m);
}

// ---------------------------------------------------------------- phương pháp lặp

/** Đưa Ax = b về x = Bx + g bằng cách chia hàng i cho aᵢᵢ (dạng lặp Jacobi). */
export function dangLap(A: Mat, b: Vec): { B: Mat; g: Vec } {
  return {
    B: A.map((h, i) => h.map((v, j) => (i === j ? 0 : -v / h[i]!) + 0)),
    g: b.map((v, i) => v / A[i]![i]!),
  };
}

/** Chéo trội nghiêm ngặt theo hàng: |aᵢᵢ| > Σ_{j≠i} |aᵢⱼ|. */
export function cheoTroiHang(A: Mat): boolean {
  return A.every((h, i) => Math.abs(h[i]!) > h.reduce((s, v, j) => (j === i ? s : s + Math.abs(v)), 0));
}

/** Lặp đơn x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + g; trả về [x⁽⁰⁾, …, x⁽ⁿ⁾]. */
export function lapDonHe(B: Mat, g: Vec, x0: Vec, soBuoc: number): Vec[] {
  const xs = [[...x0]];
  for (let k = 0; k < soBuoc; k++) xs.push(nhanMV(B, xs[k]!).map((v, i) => v + g[i]!));
  return xs;
}

export function jacobi(A: Mat, b: Vec, x0: Vec, soBuoc: number): Vec[] {
  const { B, g } = dangLap(A, b);
  return lapDonHe(B, g, x0, soBuoc);
}

/** Gauss–Seidel: tính xᵢ mới dùng ngay các x₁…xᵢ₋₁ vừa tính. */
export function gaussSeidel(A: Mat, b: Vec, x0: Vec, soBuoc: number): Vec[] {
  const xs = [[...x0]];
  const n = A.length;
  for (let k = 0; k < soBuoc; k++) {
    const x = [...xs[k]!];
    for (let i = 0; i < n; i++) {
      let s = b[i]!;
      for (let j = 0; j < n; j++) if (j !== i) s -= A[i]![j]! * x[j]!;
      x[i] = s / A[i]![i]!;
    }
    xs.push(x);
  }
  return xs;
}

const hieu = (a: Vec, b: Vec) => a.map((v, i) => v - b[i]!);

/** ‖x⁽ᵏ⁾ − x*‖∞ ≤ q/(1 − q)·‖x⁽ᵏ⁾ − x⁽ᵏ⁻¹⁾‖∞ với q = ‖B‖∞ < 1. */
export function saiSoHauNghiemHe(q: number, xTruoc: Vec, xSau: Vec): number {
  return (q / (1 - q)) * chuanVecto(hieu(xSau, xTruoc), 'vc');
}

/** ‖x⁽ᵏ⁾ − x*‖∞ ≤ qᵏ/(1 − q)·‖x⁽¹⁾ − x⁽⁰⁾‖∞. */
export function saiSoTienNghiemHe(q: number, x0: Vec, x1: Vec, k: number): number {
  return (q ** k / (1 - q)) * chuanVecto(hieu(x1, x0), 'vc');
}

/** Số bước k nhỏ nhất để qᵏ/(1 − q)·d ≤ ε (d = ‖x⁽¹⁾ − x⁽⁰⁾‖∞). */
export function soBuocLapHe(q: number, d: number, eps: number): number {
  if (d === 0) return 0;
  return Math.max(0, Math.ceil(Math.log((eps * (1 - q)) / d) / Math.log(q) - 1e-12));
}

/** Ma trận lặp Gauss–Seidel B = −(D + L)⁻¹U với A = L + D + U (L dưới, U trên đường chéo). */
export function maTranLapSeidel(A: Mat): Mat {
  const n = A.length;
  const DL = A.map((h, i) => h.map((v, j) => (j <= i ? v : 0)));
  const U = A.map((h, i) => h.map((v, j) => (j > i ? -v : 0)));
  const nd = nghichDao(DL);
  if (!nd) return Array.from({ length: n }, () => new Array<number>(n).fill(NaN));
  return nhanMM(nd, U).map((h) => h.map((v) => v + 0));
}
