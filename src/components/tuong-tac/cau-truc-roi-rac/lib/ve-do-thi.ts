/** Hình học để vẽ đồ thị bằng SVG: bố trí đỉnh, đường của cạnh (song song, khuyên, mũi tên), giao cắt. */
import type { DoThi } from './do-thi';

export type Diem = [number, number];

/** n đỉnh đều trên đường tròn tâm giữa khung W×H, bán kính R; đỉnh đầu ở trên cùng, đi theo chiều kim đồng hồ. */
export function viTriVong(n: number, W: number, H: number, R: number): Diem[] {
  if (n === 1) return [[W / 2, H / 2]];
  return Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [W / 2 + R * Math.cos(t), H / 2 + R * Math.sin(t)] as Diem;
  });
}

export function ganLuoi([x, y]: Diem, buoc: number, [x0, y0, x1, y1]: [number, number, number, number]): Diem {
  const g = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(v / buoc) * buoc));
  return [g(x, x0, x1), g(y, y0, y1)];
}

export interface HinhCanh {
  /** thuộc tính d của <path> */
  d: string;
  /** vị trí đặt nhãn trọng số */
  nhan: Diem;
}

const r1 = (x: number) => Math.round(x * 10) / 10;

/**
 * Đường vẽ từng cạnh. Cạnh song song (kể cả hai cung ngược chiều) cong đều về hai phía;
 * với đồ thị có hướng, đường dừng ở mép đỉnh (bán kính r) để mũi tên không bị che.
 */
export function hinhCanh(g: DoThi, pos: Diem[], r = 0): HinhCanh[] {
  const nhom = new Map<string, number[]>();
  g.canh.forEach((c, i) => {
    const k = `${Math.min(c.u, c.v)}-${Math.max(c.u, c.v)}`;
    nhom.set(k, [...(nhom.get(k) ?? []), i]);
  });
  return g.canh.map((c, i) => {
    const [ax, ay] = pos[c.u]!;
    const [bx, by] = pos[c.v]!;
    if (c.u === c.v) {
      const thu = nhom.get(`${c.u}-${c.u}`)!.indexOf(i);
      const R = 11 + 5 * thu;
      // khuyên phía trên đỉnh
      const sx = ax - R * 0.8;
      const ex = ax + R * 0.8;
      const sy = ay - r * 0.6;
      return { d: `M ${r1(sx)} ${r1(sy)} A ${R} ${R} 0 1 1 ${r1(ex)} ${r1(sy)}`, nhan: [ax, ay - r - 2 * R] as Diem };
    }
    const ds = nhom.get(`${Math.min(c.u, c.v)}-${Math.max(c.u, c.v)}`)!;
    const k = ds.length;
    const thu = ds.indexOf(i);
    // độ lệch theo pháp tuyến của hướng chuẩn (đỉnh nhỏ → đỉnh lớn), để hai cung ngược chiều tách ra
    const lech = k === 1 ? 0 : (thu - (k - 1) / 2) * 28;
    const [px, py] = c.u < c.v ? [ax, ay] : [bx, by];
    const [qx, qy] = c.u < c.v ? [bx, by] : [ax, ay];
    const L = Math.hypot(qx - px, qy - py) || 1;
    const nx = -(qy - py) / L;
    const ny = (qx - px) / L;
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    if (lech === 0) {
      const ux = (bx - ax) / L;
      const uy = (by - ay) / L;
      const cat = g.coHuong ? r : 0;
      const d = `M ${r1(ax + ux * cat)} ${r1(ay + uy * cat)} L ${r1(bx - ux * cat)} ${r1(by - uy * cat)}`;
      return { d, nhan: [mx + nx * 11, my + ny * 11] as Diem };
    }
    // điểm điều khiển của Bézier bậc hai: đỉnh đường cong lệch `lech` khỏi trung điểm
    const cx = mx + nx * lech * 2;
    const cy = my + ny * lech * 2;
    let [sx, sy, ex, ey] = [ax, ay, bx, by];
    if (g.coHuong && r > 0) {
      const l1 = Math.hypot(cx - ax, cy - ay) || 1;
      const l2 = Math.hypot(cx - bx, cy - by) || 1;
      sx = ax + ((cx - ax) / l1) * r;
      sy = ay + ((cy - ay) / l1) * r;
      ex = bx + ((cx - bx) / l2) * r;
      ey = by + ((cy - by) / l2) * r;
    }
    const d = `M ${r1(sx)} ${r1(sy)} Q ${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}`;
    return { d, nhan: [mx + nx * (lech + Math.sign(lech) * 10), my + ny * (lech + Math.sign(lech) * 10)] as Diem };
  });
}

const tich = (a: Diem, b: Diem, c: Diem) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Hai đoạn thẳng cắt nhau tại một điểm trong (không tính chung đầu mút, không tính chạm hay song song). */
export function catNhau(a: Diem, b: Diem, c: Diem, d: Diem): boolean {
  const eps = 1e-9;
  const d1 = tich(c, d, a);
  const d2 = tich(c, d, b);
  const d3 = tich(a, b, c);
  const d4 = tich(a, b, d);
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}

/** Số cặp cạnh (vẽ bằng đoạn thẳng) cắt nhau trong một cách vẽ; `cap` là các cặp chỉ số cạnh. */
export function demGiaoCat(g: DoThi, pos: Diem[]): { so: number; cap: [number, number][] } {
  const cap: [number, number][] = [];
  const E = g.canh;
  for (let i = 0; i < E.length; i++)
    for (let j = i + 1; j < E.length; j++) {
      const a = E[i]!;
      const b = E[j]!;
      if (a.u === a.v || b.u === b.v) continue;
      if (catNhau(pos[a.u]!, pos[a.v]!, pos[b.u]!, pos[b.v]!)) cap.push([i, j]);
    }
  return { so: cap.length, cap };
}
