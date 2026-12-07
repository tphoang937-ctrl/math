/** Chiếu trực giao trong L²: lên đa thức bậc ≤ n trên [−1, 1] (đa thức Legendre) và tổng riêng Fourier trên [−π, π]. */
type F = (x: number) => number;

/**
 * Tích phân Gauss–Legendre 3 điểm ghép trên n khoảng con bằng nhau (n chẵn): chính xác với đa thức bậc ≤ 5
 * trên mỗi khoảng và **không lấy giá trị tại đầu mút** của khoảng con. Với đoạn đối xứng [−a, a], điểm 0 là
 * đầu mút chung của hai khoảng con, nên hàm nhảy hay gãy tại 0 (sóng vuông, bậc thang, |x|) vẫn được tính đúng
 * (quy tắc Simpson lấy f(0) với trọng số khác 0 và lệch cỡ bước lưới).
 */
const GAUSS3_X = Math.sqrt(3 / 5);
export function tichPhan(f: F, a: number, b: number, n = 2000): number {
  const m = n % 2 ? n + 1 : n;
  const h = (b - a) / m;
  let s = 0;
  for (let i = 0; i < m; i++) {
    const c = a + (i + 0.5) * h;
    const d = (h / 2) * GAUSS3_X;
    s += 5 * f(c - d) + 8 * f(c) + 5 * f(c + d);
  }
  return (s * h) / 18;
}

/** Đa thức Legendre Pₖ(x) theo công thức truy hồi (k+1)Pₖ₊₁ = (2k+1)xPₖ − kPₖ₋₁. */
export function legendre(k: number, x: number): number {
  if (k === 0) return 1;
  let p0 = 1;
  let p1 = x;
  for (let j = 1; j < k; j++)
    [p0, p1] = [p1, ((2 * j + 1) * x * p1 - j * p0) / (j + 1)];
  return p1;
}

/** Hình chiếu trực giao của f lên đa thức bậc ≤ n trong L²[−1, 1]: Σ cₖPₖ với cₖ = (2k+1)/2 ∫ f Pₖ. */
export function chieuLegendre(f: F, n: number): F & { heSo: number[] } {
  const heSo = Array.from(
    { length: n + 1 },
    (_, k) => ((2 * k + 1) / 2) * tichPhan((x) => f(x) * legendre(k, x), -1, 1),
  );
  const p = ((x: number) =>
    heSo.reduce((s, c, k) => s + c * legendre(k, x), 0)) as F & {
    heSo: number[];
  };
  p.heSo = heSo;
  return p;
}

export const chuanL2 = (f: F, a: number, b: number) =>
  Math.sqrt(tichPhan((x) => f(x) ** 2, a, b));
export const saiSoL2 = (f: F, g: F, a: number, b: number) =>
  chuanL2((x) => f(x) - g(x), a, b);

export interface HeSoFourier {
  a: number[];
  b: number[];
}

/** aₖ = (1/π)∫ f cos kx, bₖ = (1/π)∫ f sin kx trên [−π, π], k = 0..N (b₀ = 0). */
export function heSoFourier(f: F, N: number): HeSoFourier {
  const a: number[] = [];
  const b: number[] = [];
  for (let k = 0; k <= N; k++) {
    a.push(
      tichPhan((x) => f(x) * Math.cos(k * x), -Math.PI, Math.PI) / Math.PI,
    );
    b.push(
      k === 0
        ? 0
        : tichPhan((x) => f(x) * Math.sin(k * x), -Math.PI, Math.PI) / Math.PI,
    );
  }
  return { a, b };
}

/** Sₙ(x) = a₀/2 + Σ (aₖ cos kx + bₖ sin kx). */
export const tongRiengFourier =
  ({ a, b }: HeSoFourier): F =>
  (x) => {
    let s = a[0]! / 2;
    for (let k = 1; k < a.length; k++)
      s += a[k]! * Math.cos(k * x) + b[k]! * Math.sin(k * x);
    return s;
  };

/** Vế trái bất đẳng thức Bessel: π(a₀²/2 + Σ(aₖ² + bₖ²)) ≤ ∫ f². */
export const tongBessel = ({ a, b }: HeSoFourier) =>
  Math.PI *
  (a[0]! ** 2 / 2 +
    a.slice(1).reduce((s, v, i) => s + v * v + b[i + 1]! ** 2, 0));

export const HAM_MAU: Record<string, { ten: string; f: F }> = {
  vuong: { ten: "sóng vuông sign(x)", f: (x) => Math.sign(x) },
  "rang-cua": { ten: "răng cưa f(x) = x", f: (x) => x },
  "tam-giac": { ten: "tam giác f(x) = |x|", f: Math.abs },
  parabol: { ten: "parabol f(x) = x²", f: (x) => x * x },
};

export const HAM_DA_THUC: Record<string, { ten: string; f: F }> = {
  "tri-tuyet-doi": { ten: "f(x) = |x|", f: Math.abs },
  mu: { ten: "f(x) = eˣ", f: Math.exp },
  "bac-thang": {
    ten: "bậc thang (0 khi x < 0, 1 khi x ≥ 0)",
    f: (x) => (x >= 0 ? 1 : 0),
  },
  cos: { ten: "f(x) = cos(πx)", f: (x) => Math.cos(Math.PI * x) },
};
