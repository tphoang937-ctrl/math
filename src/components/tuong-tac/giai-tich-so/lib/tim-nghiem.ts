/**
 * Giải gần đúng phương trình f(x) = 0 (chương 2 môn Giải tích số). Hàm thuần, trả về toàn bộ các
 * bước để minh hoạ và bảng lặp dùng lại được. Test: tests/unit/giai-tich-so/tim-nghiem.test.ts.
 */

type F = (x: number) => number;

export interface BuocChiaDoi {
  n: number;
  a: number;
  b: number;
  c: number;
  fa: number;
  fb: number;
  fc: number;
  /** |c − x*| ≤ (b − a)/2 */
  canSaiSo: number;
}

/**
 * Phương pháp chia đôi trên [a; b] với f(a)·f(b) < 0. Bước n có khoảng [aₙ; bₙ], trung điểm cₙ và
 * cận sai số (bₙ − aₙ)/2 = (b − a)/2ⁿ⁺¹. Dừng sau `soBuoc` bước, hoặc khi cận sai số ≤ tol, hoặc khi
 * f(cₙ) = 0.
 */
export function chiaDoi(f: F, a: number, b: number, opts: { soBuoc?: number; tol?: number }): { buoc: BuocChiaDoi[]; nghiem: number } {
  let fa = f(a);
  let fb = f(b);
  if (!(fa * fb < 0)) throw new Error('Cần f(a) và f(b) trái dấu để dùng phương pháp chia đôi.');
  const max = opts.soBuoc ?? 200;
  const buoc: BuocChiaDoi[] = [];
  for (let n = 0; n < max; n++) {
    const c = (a + b) / 2;
    const fc = f(c);
    const canSaiSo = (b - a) / 2;
    buoc.push({ n, a, b, c, fa, fb, fc, canSaiSo });
    if (fc === 0 || (opts.tol !== undefined && canSaiSo <= opts.tol)) break;
    if (fa * fc < 0) {
      b = c;
      fb = fc;
    } else {
      a = c;
      fa = fc;
    }
  }
  return { buoc, nghiem: buoc.at(-1)!.c };
}

/** Số bước n nhỏ nhất (đếm từ 0) để (b − a)/2ⁿ⁺¹ ≤ ε. */
export function soBuocChiaDoi(a: number, b: number, eps: number): number {
  let n = 0;
  while ((b - a) / 2 ** (n + 1) > eps) n++;
  return n;
}

/** Đánh giá tiên nghiệm của lặp đơn: |xₙ − x*| ≤ qⁿ/(1 − q)·|x₁ − x₀|. */
export function saiSoTienNghiem(q: number, x0: number, x1: number, n: number): number {
  return (q ** n / (1 - q)) * Math.abs(x1 - x0);
}

/** Đánh giá hậu nghiệm của lặp đơn: |xₙ − x*| ≤ q/(1 − q)·|xₙ − xₙ₋₁|. */
export function saiSoHauNghiem(q: number, xn: number, xn1: number): number {
  return (q / (1 - q)) * Math.abs(xn - xn1);
}

/** Số bước nhỏ nhất để đánh giá tiên nghiệm ≤ ε. */
export function soBuocLapDon(q: number, d01: number, eps: number): number {
  let n = 0;
  while ((q ** n / (1 - q)) * d01 > eps) n++;
  return n;
}

/**
 * Lặp đơn xₙ₊₁ = φ(xₙ). Dừng sau `soBuoc` bước; hoặc, nếu cho q và tol, khi đánh giá hậu nghiệm ≤ tol.
 * `phanKy` = true nếu dãy ra vô cực hoặc bước cuối dài hơn bước đầu.
 */
export function lapDon(phi: F, x0: number, opts: { soBuoc?: number; tol?: number; q?: number }): { x: number[]; phanKy: boolean } {
  const x = [x0];
  const max = opts.soBuoc ?? 500;
  for (let n = 1; n <= max; n++) {
    const v = phi(x[n - 1]!);
    x.push(v);
    if (!Number.isFinite(v)) break;
    if (opts.tol !== undefined && opts.q !== undefined && saiSoHauNghiem(opts.q, v, x[n - 1]!) <= opts.tol) break;
  }
  const last = x.at(-1)!;
  const dauTien = Math.abs(x[1]! - x[0]!);
  const cuoi = Math.abs(last - x.at(-2)!);
  const phanKy = !Number.isFinite(last) || (x.length > 2 && cuoi > dauTien);
  return { x, phanKy };
}

export interface BuocNewton {
  n: number;
  x: number;
  fx: number;
  dfx: number;
}

export type KetLuanNewton = 'hoi-tu' | 'chu-trinh' | 'phan-ky' | 'dao-ham-bang-0' | 'chua-hoi-tu';

/**
 * Newton xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ). Dừng sau `soBuoc` bước, khi |xₙ − xₙ₋₁| < tol, khi f′(xₙ) = 0, hoặc
 * khi dãy ra vô cực. Kết luận: hội tụ (bước cuối rất nhỏ), chu trình (xₙ = xₙ₋₂), phân kỳ (|x| tăng
 * vượt 10⁶ hoặc không hữu hạn).
 */
export function newton(f: F, df: F, x0: number, opts: { soBuoc?: number; tol?: number }): { buoc: BuocNewton[]; ketLuan: KetLuanNewton } {
  const max = opts.soBuoc ?? 100;
  const tol = opts.tol ?? 0;
  const buoc: BuocNewton[] = [];
  let x = x0;
  for (let n = 0; ; n++) {
    const fx = f(x);
    const dfx = df(x);
    buoc.push({ n, x, fx, dfx });
    if (!Number.isFinite(x) || Math.abs(x) > 1e6) return { buoc, ketLuan: 'phan-ky' };
    if (n > 0 && Math.abs(x - buoc[n - 1]!.x) < tol) return { buoc, ketLuan: 'hoi-tu' };
    if (n >= max) break;
    if (dfx === 0) return { buoc, ketLuan: fx === 0 ? 'hoi-tu' : 'dao-ham-bang-0' };
    x = x - fx / dfx;
  }
  const n = buoc.length - 1;
  const xs = buoc.map((b) => b.x);
  const buocCuoi = Math.abs(xs[n]! - xs[n - 1]!);
  if (buocCuoi <= 1e-10 * Math.max(1, Math.abs(xs[n]!))) return { buoc, ketLuan: 'hoi-tu' };
  if (n >= 2 && Math.abs(xs[n]! - xs[n - 2]!) <= 1e-12 * Math.max(1, Math.abs(xs[n]!))) return { buoc, ketLuan: 'chu-trinh' };
  if (Math.abs(xs[n]!) > 1e6) return { buoc, ketLuan: 'phan-ky' };
  const tangDan = n >= 3 && Math.abs(xs[n]!) > Math.abs(xs[n - 1]!) && Math.abs(xs[n - 1]!) > Math.abs(xs[n - 2]!) && buocCuoi > Math.abs(xs[1]! - xs[0]!);
  return { buoc, ketLuan: tangDan ? 'phan-ky' : 'chua-hoi-tu' };
}

/**
 * Phương pháp dây cung (regula falsi) trên [a; b], f(a)f(b) < 0. Giữ khoảng chứa nghiệm; khi f″ không
 * đổi dấu thì một đầu mút d (đầu mút có f(d)·f″(d) > 0) đứng yên và
 * xₙ₊₁ = xₙ − f(xₙ)(xₙ − d)/(f(xₙ) − f(d)), x₀ là đầu mút còn lại.
 */
export function dayCung(f: F, a: number, b: number, opts: { soBuoc?: number; tol?: number }): { x: number[]; diemCoDinh: number | null } {
  let fa = f(a);
  let fb = f(b);
  if (!(fa * fb < 0)) throw new Error('Cần f(a) và f(b) trái dấu để dùng phương pháp dây cung.');
  const max = opts.soBuoc ?? 200;
  // x₀ là đầu mút không cố định; xác định đầu mút cố định bằng dấu của f″ ước lượng ở giữa khoảng
  const m = (a + b) / 2;
  const h = (b - a) * 1e-3;
  const f2 = (f(m + h) - 2 * f(m) + f(m - h)) / (h * h);
  const coDinhLaB = fb * f2 > 0;
  const x: number[] = [coDinhLaB ? a : b];
  const coDinh = new Set<number>();
  for (let n = 0; n < max; n++) {
    const c = b - (fb * (b - a)) / (fb - fa);
    const fc = f(c);
    x.push(c);
    if (fc === 0 || (opts.tol !== undefined && Math.abs(c - x[n]!) < opts.tol)) break;
    if (fa * fc < 0) {
      coDinh.add(a);
      b = c;
      fb = fc;
    } else {
      coDinh.add(b);
      a = c;
      fa = fc;
    }
  }
  return { x, diemCoDinh: coDinh.size === 1 ? [...coDinh][0]! : null };
}

/** Phương pháp cát tuyến xₙ₊₁ = xₙ − f(xₙ)(xₙ − xₙ₋₁)/(f(xₙ) − f(xₙ₋₁)). */
export function catTuyen(f: F, x0: number, x1: number, opts: { soBuoc?: number; tol?: number }): { x: number[] } {
  const x = [x0, x1];
  const max = opts.soBuoc ?? 100;
  for (let n = 1; n < max; n++) {
    const a = x[n - 1]!;
    const b = x[n]!;
    const fa = f(a);
    const fb = f(b);
    if (fb === fa) break;
    const c = b - (fb * (b - a)) / (fb - fa);
    x.push(c);
    if (!Number.isFinite(c) || (opts.tol !== undefined && Math.abs(c - b) < opts.tol)) break;
  }
  return { x };
}

/**
 * Ước lượng bậc hội tụ từ dãy sai số eₙ: pₙ = ln(eₙ₊₁/eₙ)/ln(eₙ/eₙ₋₁), n = 1, …, N − 1.
 * Bỏ qua các sai số bằng 0.
 */
export function uocLuongBac(e: number[]): number[] {
  const v = e.filter((x) => x > 0);
  const p: number[] = [];
  for (let n = 1; n + 1 < v.length; n++) p.push(Math.log(v[n + 1]! / v[n]!) / Math.log(v[n]! / v[n - 1]!));
  return p;
}

/**
 * Bậc hội tụ "trung bình": hệ số góc của đường hồi quy bình phương tối thiểu của ln eₙ₊₁ theo ln eₙ.
 * Chỉ dùng các cặp có cả hai sai số trong (1e-13; ∞) để tránh vùng sai số máy. Ít hơn 2 cặp: NaN.
 */
export function bacHoiQuy(e: number[]): number {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let n = 0; n + 1 < e.length; n++) {
    const a = e[n]!;
    const b = e[n + 1]!;
    if (a > 1e-13 && b > 1e-13 && Number.isFinite(a) && Number.isFinite(b)) {
      xs.push(Math.log(a));
      ys.push(Math.log(b));
    }
  }
  if (xs.length < 2) return NaN;
  const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
  const my = ys.reduce((s, v) => s + v, 0) / ys.length;
  let sxy = 0;
  let sxx = 0;
  xs.forEach((x, i) => {
    sxy += (x - mx) * (ys[i]! - my);
    sxx += (x - mx) ** 2;
  });
  return sxy / sxx;
}
