/** Chuẩn p trên Rⁿ và đường đơn vị {x : ‖x‖_p = 1} trong mặt phẳng. */
export type Vec = number[];

/** ‖x‖_p = (Σ|xᵢ|^p)^(1/p); p = Infinity cho max|xᵢ|. Tính theo thang max để không tràn số. */
export function chuanP(x: Vec, p: number): number {
  const m = Math.max(0, ...x.map((t) => Math.abs(t)));
  if (m === 0) return 0;
  if (p === Infinity) return m;
  let s = 0;
  for (const t of x) s += (Math.abs(t) / m) ** p;
  return m * s ** (1 / p);
}

/** n điểm trên đường đơn vị theo chuẩn p, bắt đầu tại (1; 0), đi ngược chiều kim đồng hồ đều theo góc. */
export function duongDonViP(p: number, n = 240): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (2 * Math.PI * k) / n;
    let c = Math.cos(a);
    let s = Math.sin(a);
    if (Math.abs(c) < 1e-15) c = 0;
    if (Math.abs(s) < 1e-15) s = 0;
    const r = chuanP([c, s], p);
    out.push([c / r, s / r]);
  }
  return out;
}

/** Công thức (Σ|xᵢ|^p)^(1/p) là một chuẩn khi và chỉ khi p ≥ 1. */
export const laChuan = (p: number) => p >= 1;
