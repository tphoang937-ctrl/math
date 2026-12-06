/** Log-hợp lý âm (NLL) của mô hình vị trí – thang đo: Gauss và Laplace, cùng ước lượng hợp lý cực đại. */
export function trungVi(d: number[]): number {
  const s = d.slice().sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/** −log L = Σ [½ log(2πσ²) + (xᵢ − μ)²/(2σ²)] */
export const nllGauss = (d: number[], mu: number, sigma: number) =>
  d.reduce((s, x) => s + 0.5 * Math.log(2 * Math.PI * sigma * sigma) + (x - mu) ** 2 / (2 * sigma * sigma), 0);

/** −log L = Σ [log(2b) + |xᵢ − μ|/b] */
export const nllLaplace = (d: number[], mu: number, b: number) => d.reduce((s, x) => s + Math.log(2 * b) + Math.abs(x - mu) / b, 0);

export const matDoGauss = (x: number, mu: number, sigma: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (Math.sqrt(2 * Math.PI) * sigma);
export const matDoLaplace = (x: number, mu: number, b: number) => Math.exp(-Math.abs(x - mu) / b) / (2 * b);

export function mleGauss(d: number[]): { mu: number; sigma: number } {
  const n = d.length;
  const mu = d.reduce((s, x) => s + x, 0) / n;
  const v = d.reduce((s, x) => s + (x - mu) ** 2, 0) / n;
  return { mu, sigma: Math.sqrt(v) };
}

export function mleLaplace(d: number[]): { mu: number; b: number } {
  const mu = trungVi(d);
  return { mu, b: d.reduce((s, x) => s + Math.abs(x - mu), 0) / d.length };
}
