/**
 * Hàm sinh thường: đa thức/chuỗi lũy thừa biểu diễn bằng mảng hệ số [a_0, a_1, …].
 * Dùng để đếm nghiệm nguyên x_1 + … + x_k = N có ràng buộc và để giải hệ thức truy hồi.
 */

/** Ràng buộc của một biến: x ∈ {min, min + buoc, …} và x ≤ max (max có thể là Infinity). */
export interface RangBuoc {
  min: number;
  max: number;
  buoc?: number;
}

/** Tích hai đa thức (tích chập hệ số), cắt ở bậc `bac` nếu có. */
export function nhanDaThuc(p: number[], q: number[], bac?: number): number[] {
  const n = bac ?? p.length + q.length - 2;
  const kq = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < p.length && i <= n; i++) {
    if (p[i] === 0) continue;
    for (let j = 0; j < q.length && i + j <= n; j++) kq[i + j]! += p[i]! * q[j]!;
  }
  return kq;
}

/** Đa thức Σ x^k (k thoả ràng buộc), cắt ở bậc `bac`. */
export function daThucRangBuoc(rb: RangBuoc, bac: number): number[] {
  const buoc = rb.buoc ?? 1;
  const kq = new Array<number>(bac + 1).fill(0);
  for (let k = rb.min; k <= Math.min(rb.max, bac); k += buoc) kq[k] = 1;
  return kq;
}

const donThuc = (k: number) => (k === 0 ? '1' : k === 1 ? 'x' : `x^{${k}}`);

/** TeX của đa thức một biến có ràng buộc, ví dụ "1 + x^{2} + x^{4} + \cdots". */
export function texDaThuc(rb: RangBuoc): string {
  const buoc = rb.buoc ?? 1;
  const mu: number[] = [];
  if (Number.isFinite(rb.max)) {
    for (let k = rb.min; k <= rb.max; k += buoc) mu.push(k);
    if (mu.length > 5) return [...mu.slice(0, 3).map(donThuc), '\\cdots', donThuc(mu[mu.length - 1]!)].join(' + ');
    return mu.length ? mu.map(donThuc).join(' + ') : '0';
  }
  for (let i = 0; i < 3; i++) mu.push(rb.min + i * buoc);
  return [...mu.map(donThuc), '\\cdots'].join(' + ');
}

/** Số nghiệm của x_1 + … + x_k = N với các ràng buộc: hệ số của x^N trong tích. */
export function demNghiem(rbs: RangBuoc[], N: number): number {
  let tich = [1];
  for (const rb of rbs) tich = nhanDaThuc(tich, daThucRangBuoc(rb, N), N);
  return tich[N] ?? 0;
}

/** Liệt kê mọi nghiệm (thứ tự từ điển). */
export function lietKeNghiem(rbs: RangBuoc[], N: number): number[][] {
  const kq: number[][] = [];
  const cur: number[] = [];
  const di = (i: number, con: number) => {
    if (i === rbs.length) {
      if (con === 0) kq.push([...cur]);
      return;
    }
    const rb = rbs[i]!;
    for (let x = rb.min; x <= Math.min(rb.max, con); x += rb.buoc ?? 1) {
      cur.push(x);
      di(i + 1, con - x);
      cur.pop();
    }
  };
  di(0, N);
  return kq;
}

/** Hệ số c_0 … c_bac của chuỗi P(x)/Q(x), Q(0) ≠ 0. */
export function chiaChuoi(P: number[], Q: number[], bac: number): number[] {
  if (!Q[0]) throw new Error('Q(0) phải khác 0');
  const c: number[] = [];
  for (let n = 0; n <= bac; n++) {
    let s = P[n] ?? 0;
    for (let i = 1; i < Q.length && i <= n; i++) s -= Q[i]! * c[n - i]!;
    c.push(s / Q[0]);
  }
  return c;
}
