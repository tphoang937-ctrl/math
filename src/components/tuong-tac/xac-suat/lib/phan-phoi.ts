/**
 * Hàm khối xác suất, mật độ, hàm phân phối và phân vị của các phân phối thông dụng.
 * Bảng tra (chuẩn, Student, khi bình phương, Fisher) trong bài học được TÍNH từ đây;
 * test đối chiếu ở tests/unit/xac-suat/phan-phoi.test.ts.
 */

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

/** ln Γ(x), x > 0 (xấp xỉ Lanczos, sai số tương đối ~1e-15). */
export function logGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  x -= 1;
  let a = LANCZOS[0]!;
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS[i]! / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

export function logChoose(n: number, k: number): number {
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}

/** C(n, k) chính xác cho số nguyên nhỏ, gần đúng (qua log Γ) khi lớn. */
export function choose(n: number, k: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return 0;
  if (n <= 60) {
    let r = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - Math.min(k, n - k) + i)) / i;
    return Math.round(r);
  }
  return Math.exp(logChoose(n, k));
}

/** Hàm gamma không đầy đủ dưới, chuẩn hoá: P(a, x) = γ(a, x)/Γ(a). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (!Number.isFinite(x)) return 1;
  const lnPre = a * Math.log(x) - x - logGamma(a);
  if (x < a + 1) {
    // chuỗi
    let sum = 1 / a;
    let term = sum;
    for (let n = 1; n < 1000; n++) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return Math.min(1, sum * Math.exp(lnPre));
  }
  // liên phân số (Lentz) cho Q(a, x)
  const tiny = 1e-300;
  let b = x + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return Math.max(0, 1 - Math.exp(lnPre) * h);
}

function betaCf(a: number, b: number, x: number): number {
  const tiny = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 1000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}

/** Hàm beta không đầy đủ chuẩn hoá I_x(a, b). */
export function betaI(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lnFront = logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  if (x < (a + 1) / (a + b + 2)) return (Math.exp(lnFront) * betaCf(a, b, x)) / a;
  return 1 - (Math.exp(lnFront) * betaCf(b, a, 1 - x)) / b;
}

/** Tìm x với F(x) = p bằng chia đôi trên [lo, hi] (F tăng). */
function invert(F: (x: number) => number, p: number, lo: number, hi: number): number {
  // mở rộng khoảng nếu cần
  while (F(hi) < p) hi *= 2;
  while (F(lo) > p) lo = lo < 0 ? lo * 2 : lo - 1;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (F(m) < p) lo = m;
    else hi = m;
    if (hi - lo < 1e-12 * Math.max(1, Math.abs(m))) break;
  }
  return (lo + hi) / 2;
}

// ---------------- Chuẩn ----------------

/** erfc với sai số tương đối ~1e-15 (W. J. Cody, rút gọn qua liên phân số cho |x| lớn). */
function erfc(x: number): number {
  const z = Math.abs(x);
  let r: number;
  if (z < 0.5) {
    // chuỗi Taylor của erf
    let sum = z;
    let term = z;
    const z2 = z * z;
    for (let n = 1; n < 60; n++) {
      term *= -z2 / n;
      const add = term / (2 * n + 1);
      sum += add;
      if (Math.abs(add) < 1e-17) break;
    }
    r = 1 - (2 / Math.sqrt(Math.PI)) * sum;
  } else {
    // erfc(z) = Q(1/2, z²)
    r = 1 - gammaP(0.5, z * z);
    if (z > 5) {
      // liên phân số trực tiếp để giữ độ chính xác ở đuôi
      let f = 0;
      for (let k = 60; k >= 1; k--) f = (k / 2) / (z + f);
      r = Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + f);
    }
  }
  return x >= 0 ? r : 2 - r;
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/** Φ((x − μ)/σ) */
export function normalCdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return 0.5 * erfc(-z / Math.SQRT2);
}

/** Hàm Laplace φ₀(x) = ∫₀ˣ mật độ chuẩn tắc = Φ(x) − 1/2 (ký hiệu φ trong nhiều giáo trình Việt Nam). */
export function laplace(x: number): number {
  return normalCdf(x) - 0.5;
}

/** Phân vị chuẩn: Φ⁻¹(p) (Acklam, rồi một bước Halley). */
export function normalQuantile(p: number, mu = 0, sigma = 1): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let x: number;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) / ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1);
  } else if (p <= 1 - pl) {
    const q = p - 0.5;
    const r = q * q;
    x = ((((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q) / (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    x = -(((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) / ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1);
  }
  for (let i = 0; i < 2; i++) {
    const e = normalCdf(x) - p;
    const u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
    x = x - u / (1 + (x * u) / 2);
  }
  return mu + sigma * x;
}

// ---------------- Student, khi bình phương, Fisher ----------------

export function tPdf(x: number, df: number): number {
  return Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (x * x) / df));
}

export function tCdf(x: number, df: number): number {
  if (x === 0) return 0.5;
  const ib = betaI(df / 2, 0.5, df / (df + x * x));
  return x > 0 ? 1 - ib / 2 : ib / 2;
}

export function tQuantile(p: number, df: number): number {
  if (p === 0.5) return 0;
  if (p < 0.5) return -tQuantile(1 - p, df);
  return invert((x) => tCdf(x, df), p, 0, 10);
}

export function chi2Pdf(x: number, df: number): number {
  if (x < 0) return 0;
  if (x === 0) return df === 2 ? 0.5 : df < 2 ? Infinity : 0;
  return Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - (df / 2) * Math.LN2 - logGamma(df / 2));
}

export function chi2Cdf(x: number, df: number): number {
  return gammaP(df / 2, x / 2);
}

export function chi2Quantile(p: number, df: number): number {
  return invert((x) => chi2Cdf(x, df), p, 0, Math.max(10, 3 * df));
}

export function fPdf(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  return Math.exp(
    0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) -
      Math.log(x) - (logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2)),
  );
}

export function fCdf(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  return betaI(d1 / 2, d2 / 2, (d1 * x) / (d1 * x + d2));
}

export function fQuantile(p: number, d1: number, d2: number): number {
  return invert((x) => fCdf(x, d1, d2), p, 0, 10);
}

// ---------------- Rời rạc ----------------

const isNat = (k: number) => Number.isInteger(k) && k >= 0;

export function binomialPmf(k: number, n: number, p: number): number {
  if (!isNat(k) || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function binomialCdf(k: number, n: number, p: number): number {
  let s = 0;
  for (let i = 0; i <= Math.min(n, Math.floor(k)); i++) s += binomialPmf(i, n, p);
  return Math.min(1, s);
}

export function poissonPmf(k: number, lambda: number): number {
  if (!isNat(k)) return 0;
  if (lambda === 0) return k === 0 ? 1 : 0;
  return Math.exp(k * Math.log(lambda) - lambda - logGamma(k + 1));
}

export function poissonCdf(k: number, lambda: number): number {
  let s = 0;
  for (let i = 0; i <= Math.floor(k); i++) s += poissonPmf(i, lambda);
  return Math.min(1, s);
}

/** X ~ G(p): số lần thử tới (kể cả) lần thành công đầu tiên, P(X = k) = (1 − p)^{k−1} p, k ≥ 1. */
export function geometricPmf(k: number, p: number): number {
  if (!Number.isInteger(k) || k < 1) return 0;
  return (1 - p) ** (k - 1) * p;
}

export function geometricCdf(k: number, p: number): number {
  if (k < 1) return 0;
  return 1 - (1 - p) ** Math.floor(k);
}

/** X ~ H(N, K, n): lấy không hoàn lại n phần tử từ N phần tử trong đó có K phần tử "tốt"; X = số phần tử tốt. */
export function hypergeomPmf(k: number, N: number, K: number, n: number): number {
  if (!isNat(k) || k > K || k > n || n - k > N - K) return 0;
  return Math.exp(logChoose(K, k) + logChoose(N - K, n - k) - logChoose(N, n));
}

export function hypergeomCdf(k: number, N: number, K: number, n: number): number {
  let s = 0;
  for (let i = 0; i <= Math.floor(k); i++) s += hypergeomPmf(i, N, K, n);
  return Math.min(1, s);
}

// ---------------- Liên tục cơ bản ----------------

export function uniformPdf(x: number, a: number, b: number): number {
  return x >= a && x <= b ? 1 / (b - a) : 0;
}
export function uniformCdf(x: number, a: number, b: number): number {
  return x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
}
/** Exp(λ): mật độ λe^{−λx}, x ≥ 0. */
export function expPdf(x: number, lambda: number): number {
  return x < 0 ? 0 : lambda * Math.exp(-lambda * x);
}
export function expCdf(x: number, lambda: number): number {
  return x <= 0 ? 0 : 1 - Math.exp(-lambda * x);
}
