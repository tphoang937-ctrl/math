/**
 * Biến ngẫu nhiên rời rạc có hữu hạn giá trị, cho bằng bảng phân phối.
 * Quy ước hàm phân phối: F(t) = P(X ≤ t) (liên tục phải). Một số giáo trình dùng P(X < t).
 */
export interface BangPhanPhoi {
  /** các giá trị, đôi một khác nhau */
  x: number[];
  /** xác suất tương ứng */
  p: number[];
}

const EPS = 1e-9;

/** null nếu bảng hợp lệ, ngược lại là thông báo lỗi tiếng Việt. */
export function kiemTraBang(b: BangPhanPhoi): string | null {
  if (b.x.length !== b.p.length) return 'Hai dòng của bảng không cùng độ dài.';
  if (new Set(b.x).size !== b.x.length) return 'Có giá trị trùng nhau; hãy gộp xác suất của chúng.';
  if (b.p.some((q) => q < -EPS)) return 'Có xác suất âm.';
  const s = b.p.reduce((a, q) => a + q, 0);
  if (Math.abs(s - 1) > 1e-6) return `Tổng các xác suất bằng ${s}, không bằng 1.`;
  return null;
}

/** F(t) = P(X ≤ t). */
export function hamPhanPhoi(b: BangPhanPhoi, t: number): number {
  let s = 0;
  b.x.forEach((v, i) => {
    if (v <= t) s += b.p[i];
  });
  return Math.min(1, s);
}

/** E[g(X)] = Σ g(xᵢ) pᵢ. */
export function kyVongHam(b: BangPhanPhoi, g: (t: number) => number): number {
  return b.x.reduce((s, v, i) => s + g(v) * b.p[i], 0);
}

export function kyVong(b: BangPhanPhoi): number {
  return kyVongHam(b, (t) => t);
}

/** D(X) = E[(X − EX)²] (tính theo định nghĩa để tránh mất chữ số). */
export function phuongSai(b: BangPhanPhoi): number {
  const m = kyVong(b);
  return kyVongHam(b, (t) => (t - m) * (t - m));
}

/** Bảng phân phối của Y = g(X): gộp các giá trị trùng, sắp tăng dần. */
export function phanPhoiHam(b: BangPhanPhoi, g: (t: number) => number): BangPhanPhoi {
  const m = new Map<number, number>();
  b.x.forEach((v, i) => {
    const y = g(v);
    m.set(y, (m.get(y) ?? 0) + b.p[i]);
  });
  const x = [...m.keys()].sort((u, v) => u - v);
  return { x, p: x.map((v) => m.get(v)!) };
}

/** Mốt: các giá trị có xác suất lớn nhất. */
export function mot(b: BangPhanPhoi): number[] {
  const max = Math.max(...b.p);
  return b.x.filter((_, i) => Math.abs(b.p[i] - max) < EPS);
}

/** Phân phối của số lần thành công trong các phép thử độc lập có xác suất thành công ps[i]. */
export function soLanThanhCong(ps: number[]): BangPhanPhoi {
  let d = [1];
  for (const q of ps) {
    const e = new Array(d.length + 1).fill(0);
    d.forEach((v, k) => {
      e[k] += v * (1 - q);
      e[k + 1] += v * q;
    });
    d = e;
  }
  return { x: d.map((_, k) => k), p: d };
}

/** Khoảng cách biến phân ½ Σ |pₖ − qₖ| (mảng ngắn hơn coi như bổ sung số 0). */
export function khoangCachBienPhan(p: number[], q: number[]): number {
  const n = Math.max(p.length, q.length);
  let s = 0;
  for (let k = 0; k < n; k++) s += Math.abs((p[k] ?? 0) - (q[k] ?? 0));
  return s / 2;
}

/** Chuẩn hoá trọng số không âm thành xác suất. */
export function chuanHoa(w: number[]): number[] {
  const s = w.reduce((a, v) => a + Math.max(0, v), 0);
  if (s <= 0) return w.map(() => 1 / w.length);
  return w.map((v) => Math.max(0, v) / s);
}
