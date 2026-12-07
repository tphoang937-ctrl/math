/**
 * Hồi quy tuyến tính đơn ŷ = b + a·x theo ba góc nhìn: hình chiếu (phương trình chuẩn),
 * tối ưu (hướng giảm gradient trên MSE), xác suất (log-hợp lý Gauss).
 */
export function khopDuongThang(x: number[], y: number[]): { b: number; a: number } {
  const n = x.length;
  const sx = x.reduce((s, t) => s + t, 0);
  const sy = y.reduce((s, t) => s + t, 0);
  const sxx = x.reduce((s, t) => s + t * t, 0);
  const sxy = x.reduce((s, t, i) => s + t * y[i], 0);
  const det = n * sxx - sx * sx;
  const a = (n * sxy - sx * sy) / det;
  const b = (sy - a * sx) / n;
  return { b, a };
}

export const rss = (x: number[], y: number[], b: number, a: number) => y.reduce((s, v, i) => s + (v - b - a * x[i]) ** 2, 0);

/** log L(b, a, σ) = −(n/2) log(2πσ²) − RSS(b, a)/(2σ²) */
export const logHopLyGauss = (x: number[], y: number[], b: number, a: number, sigma: number) =>
  (-x.length / 2) * Math.log(2 * Math.PI * sigma * sigma) - rss(x, y, b, a) / (2 * sigma * sigma);

/** MSE L(b, a) = (1/n)Σ(b + a xᵢ − yᵢ)² và gradient */
export const mse = (x: number[], y: number[], b: number, a: number) => rss(x, y, b, a) / x.length;
export function gradMse(x: number[], y: number[], b: number, a: number): [number, number] {
  const n = x.length;
  let gb = 0;
  let ga = 0;
  x.forEach((t, i) => {
    const r = b + a * t - y[i];
    gb += r;
    ga += r * t;
  });
  return [(2 / n) * gb, (2 / n) * ga];
}

/** [m, M]: trị riêng nhỏ nhất, lớn nhất của Hesse (2/n)XᵀX, X = [1 x] */
export function triRiengHesseMse(x: number[]): [number, number] {
  const n = x.length;
  const sx = x.reduce((s, t) => s + t, 0);
  const sxx = x.reduce((s, t) => s + t * t, 0);
  const tb = (n + sxx) / 2;
  const r = Math.sqrt(((n - sxx) / 2) ** 2 + sx * sx);
  return [(2 / n) * (tb - r), (2 / n) * (tb + r)];
}

/** ngưỡng 2/λ_max của Hesse (2/n)XᵀX, X = [1 x] */
export function nguongBuocMse(x: number[]): number {
  return 2 / triRiengHesseMse(x)[1];
}

export function quyDaoGdMse(x: number[], y: number[], w0: [number, number], eta: number, soBuoc: number): [number, number][] {
  const q: [number, number][] = [w0];
  let w = w0;
  for (let k = 0; k < soBuoc; k++) {
    const g = gradMse(x, y, w[0], w[1]);
    w = [w[0] - eta * g[0], w[1] - eta * g[1]];
    q.push(w);
    if (!Number.isFinite(w[0]) || Math.hypot(w[0], w[1]) > 1e12) break;
  }
  return q;
}
