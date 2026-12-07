/**
 * Nội suy đa thức (chương 4 Giải tích số): cơ sở Lagrange, tỷ sai phân, dạng Newton,
 * sai phân hữu hạn, mốc đều và mốc Chebyshev, sai số cực đại. Test: tests/unit/giai-tich-so/noi-suy.test.ts
 */

/** Đa thức cơ sở Lagrange ℓᵢ(x) = ∏_{j≠i} (x − xⱼ)/(xᵢ − xⱼ). */
export function coSoLagrange(xs: number[], i: number, x: number): number {
  let l = 1;
  const xi = xs[i]!;
  for (let j = 0; j < xs.length; j++) if (j !== i) l *= (x - xs[j]!) / (xi - xs[j]!);
  return l;
}

/** Giá trị đa thức nội suy dạng Lagrange P(x) = Σ yᵢ ℓᵢ(x). */
export function lagrange(xs: number[], ys: number[], x: number): number {
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += ys[i]! * coSoLagrange(xs, i, x);
  return s;
}

/** Bảng tỷ sai phân: T[k][i] = f[xᵢ, …, xᵢ₊ₖ] (cột k có n + 1 − k phần tử). */
export function bangTySaiPhan(xs: number[], ys: number[]): number[][] {
  const T: number[][] = [ys.slice()];
  for (let k = 1; k < xs.length; k++) {
    const truoc = T[k - 1]!;
    const cot: number[] = [];
    for (let i = 0; i + k < xs.length; i++) cot.push((truoc[i + 1]! - truoc[i]!) / (xs[i + k]! - xs[i]!));
    T.push(cot);
  }
  return T;
}

/** Hệ số dạng Newton: cₖ = f[x₀, …, xₖ] (đường chéo trên của bảng tỷ sai phân). */
export function heSoNewton(xs: number[], ys: number[]): number[] {
  return bangTySaiPhan(xs, ys).map((cot) => cot[0]!);
}

/** P(x) = c₀ + c₁(x − x₀) + … + cₙ(x − x₀)…(x − xₙ₋₁), tính lồng nhau kiểu Horner. */
export function giaTriNewton(xs: number[], c: number[], x: number): number {
  let p = c[c.length - 1]!;
  for (let k = c.length - 2; k >= 0; k--) p = p * (x - xs[k]!) + c[k]!;
  return p;
}

/** Hệ số theo luỹ thừa a₀ + a₁x + … + aₙxⁿ của đa thức nội suy (đổi từ dạng Newton). */
export function heSoLuyThua(xs: number[], ys: number[]): number[] {
  const c = heSoNewton(xs, ys);
  const n = c.length - 1;
  let a: number[] = [c[n]!];
  for (let k = n - 1; k >= 0; k--) {
    // a(x) ← a(x)·(x − xₖ) + cₖ
    const moi = new Array<number>(a.length + 1).fill(0);
    for (let i = 0; i < a.length; i++) {
      moi[i + 1]! += a[i]!;
      moi[i] = moi[i]! - xs[k]! * a[i]!;
    }
    moi[0] = moi[0]! + c[k]!;
    a = moi;
  }
  return a;
}

/** Bảng sai phân tiến: D[k][i] = Δᵏyᵢ. */
export function bangSaiPhan(ys: number[]): number[][] {
  const D: number[][] = [ys.slice()];
  for (let k = 1; k < ys.length; k++) {
    const t = D[k - 1]!;
    D.push(t.slice(1).map((v, i) => v - t[i]!));
  }
  return D;
}

/** n + 1 mốc cách đều trên [a; b]. */
export function mocDeu(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => (i === n ? b : a + ((b - a) * i) / n));
}

/** n + 1 mốc Chebyshev (nghiệm của Tₙ₊₁) đổi biến sang [a; b], xếp tăng dần. */
export function mocChebyshev(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.cos(((2 * (n - i) + 1) * Math.PI) / (2 * (n + 1)));
    return (a + b) / 2 + ((b - a) / 2) * t;
  });
}

/** ω(x) = (x − x₀)(x − x₁)…(x − xₙ). */
export function omega(xs: number[], x: number): number {
  return xs.reduce((p, xi) => p * (x - xi), 1);
}

/** max |f(x) − p(x)| lấy trên lưới m + 1 điểm đều của [a; b]. */
export function saiSoCucDai(f: (x: number) => number, p: (x: number) => number, a: number, b: number, m = 2000): number {
  let e = 0;
  for (let k = 0; k <= m; k++) {
    const x = a + ((b - a) * k) / m;
    const d = Math.abs(f(x) - p(x));
    if (d > e || Number.isNaN(d)) e = d;
  }
  return e;
}

const MU = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const mu = (k: number) => (k < MU.length ? MU[k]! : String(k).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join(''));

/** Viết a₀ + a₁x + … thành chữ kiểu Việt Nam ("2 − 2x²"), bỏ hệ số gần 0 (tương đối 1e-10). */
export function vietDaThuc(a: number[], chuSo = 4): string {
  const lon = Math.max(1, ...a.map(Math.abs));
  const so = (v: number) => {
    const s = v.toFixed(chuSo);
    return (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s).replace('.', ',');
  };
  let kq = '';
  a.forEach((v, k) => {
    if (Math.abs(v) < 1e-10 * lon || so(Math.abs(v)) === '0') return;
    const tuyetDoi = Math.abs(v);
    const heSo = k > 0 && so(tuyetDoi) === '1' ? '' : so(tuyetDoi);
    const hang = k === 0 ? heSo : `${heSo}x${mu(k)}`;
    if (kq === '') kq = (v < 0 ? '−' : '') + hang;
    else kq += (v < 0 ? ' − ' : ' + ') + hang;
  });
  return kq === '' ? '0' : kq;
}

/**
 * Hoành độ cho một mốc đang kéo: gần x nhất, nằm trong [min; max] và cách mọi mốc khác ít nhất d
 * (để bài toán nội suy vẫn có nghiệm duy nhất). Không còn chỗ thì trả null (giữ vị trí cũ).
 */
export function hoanhDoHopLe(khac: number[], x: number, min: number, max: number, d: number): number | null {
  const hopLe = (v: number) => v >= min - 1e-12 && v <= max + 1e-12 && khac.every((t) => Math.abs(v - t) >= d - 1e-12);
  const ungVien = [Math.min(max, Math.max(min, x)), min, max, ...khac.flatMap((t) => [t - d, t + d])];
  let tot: number | null = null;
  for (const v of ungVien) if (hopLe(v) && (tot === null || Math.abs(v - x) < Math.abs(tot - x))) tot = v;
  return tot;
}
