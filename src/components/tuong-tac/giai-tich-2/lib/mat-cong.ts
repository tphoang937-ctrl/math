/**
 * Logic vẽ mặt z = f(x, y) trong không gian bằng SVG (Giải tích 2):
 * phép chiếu trực giao theo góc quay/nghiêng, lưới giá trị, mảnh mặt xếp theo độ sâu (thuật toán hoạ sĩ),
 * đường mức bằng marching squares.
 */
import { compile } from '../../../../lib/expr';

export type Diem2 = [number, number];
export type Diem3 = [number, number, number];
export type Ham2 = (x: number, y: number) => number;

/** Biên dịch chuỗi biểu thức hai biến x, y thành hàm; giá trị không hữu hạn trả về NaN. */
export function bienDichHam2(src: string, thamSo: Record<string, number> = {}): Ham2 {
  const names = ['x', 'y', ...Object.keys(thamSo)];
  const g = compile(src, names);
  return (x, y) => {
    const v = g({ x, y, ...thamSo });
    return Number.isFinite(v) ? v : NaN;
  };
}

/**
 * Phép chiếu trực giao: quay quanh trục Oz một góc `quay`, rồi nghiêng một góc `nghieng`
 * (0: nhìn ngang, π/2: nhìn từ trên xuống). Trả [u, v, sâu]: u sang phải, v lên trên, sâu càng lớn càng xa.
 */
export function phepChieu(quay: number, nghieng: number): (x: number, y: number, z: number) => Diem3 {
  const ca = Math.cos(quay);
  const sa = Math.sin(quay);
  const ce = Math.cos(nghieng);
  const se = Math.sin(nghieng);
  return (x, y, z) => {
    const xr = x * ca - y * sa;
    const yr = x * sa + y * ca;
    return [xr, yr * se + z * ce, yr * ce - z * se];
  };
}

export interface Luoi {
  xs: number[];
  ys: number[];
  /** z[i][j] = f(xs[i], ys[j]); NaN nếu không xác định */
  z: number[][];
  zMin: number;
  zMax: number;
}

export function luoiMat(f: Ham2, xr: Diem2, yr: Diem2, n: number): Luoi {
  const xs = Array.from({ length: n + 1 }, (_, i) => xr[0] + ((xr[1] - xr[0]) * i) / n);
  const ys = Array.from({ length: n + 1 }, (_, j) => yr[0] + ((yr[1] - yr[0]) * j) / n);
  let zMin = Infinity;
  let zMax = -Infinity;
  const z = xs.map((x) =>
    ys.map((y) => {
      const v = f(x, y);
      if (!Number.isFinite(v)) return NaN;
      if (v < zMin) zMin = v;
      if (v > zMax) zMax = v;
      return v;
    }),
  );
  if (zMin > zMax) {
    zMin = 0;
    zMax = 0;
  }
  return { xs, ys, z, zMin, zMax };
}

export interface Manh {
  /** bốn đỉnh đã chiếu [u, v] */
  diem: Diem2[];
  /** độ sâu trung bình */
  sau: number;
  /** cao độ trung bình (để tô màu) */
  z: number;
}

/** Các mảnh tứ giác của mặt, xếp từ xa tới gần. `kepZ` cắt cao độ để mặt không vượt khung. */
export function manhMat(L: Luoi, P: (x: number, y: number, z: number) => Diem3, kepZ?: Diem2): Manh[] {
  const out: Manh[] = [];
  const kz = (v: number) => (kepZ ? Math.min(kepZ[1], Math.max(kepZ[0], v)) : v);
  for (let i = 0; i + 1 < L.xs.length; i++) {
    for (let j = 0; j + 1 < L.ys.length; j++) {
      const c: Diem3[] = [
        [L.xs[i]!, L.ys[j]!, L.z[i]![j]!],
        [L.xs[i + 1]!, L.ys[j]!, L.z[i + 1]![j]!],
        [L.xs[i + 1]!, L.ys[j + 1]!, L.z[i + 1]![j + 1]!],
        [L.xs[i]!, L.ys[j + 1]!, L.z[i]![j + 1]!],
      ];
      if (c.some((p) => Number.isNaN(p[2]))) continue;
      const pr = c.map(([x, y, z]) => P(x, y, kz(z)));
      out.push({
        diem: pr.map((p) => [p[0], p[1]] as Diem2),
        sau: (pr[0]![2] + pr[1]![2] + pr[2]![2] + pr[3]![2]) / 4,
        z: (c[0]![2] + c[1]![2] + c[2]![2] + c[3]![2]) / 4,
      });
    }
  }
  return out.sort((a, b) => b.sau - a.sau);
}

/** Đường mức f = c: danh sách đoạn thẳng (marching squares, nội suy tuyến tính trên cạnh ô). */
export function duongMuc(L: Luoi, c: number): [Diem2, Diem2][] {
  const segs: [Diem2, Diem2][] = [];
  const cat = (p: Diem2, a: number, q: Diem2, b: number): Diem2 => {
    const t = (c - a) / (b - a);
    return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  };
  for (let i = 0; i + 1 < L.xs.length; i++) {
    for (let j = 0; j + 1 < L.ys.length; j++) {
      const P: Diem2[] = [
        [L.xs[i]!, L.ys[j]!],
        [L.xs[i + 1]!, L.ys[j]!],
        [L.xs[i + 1]!, L.ys[j + 1]!],
        [L.xs[i]!, L.ys[j + 1]!],
      ];
      const v = [L.z[i]![j]!, L.z[i + 1]![j]!, L.z[i + 1]![j + 1]!, L.z[i]![j + 1]!];
      if (v.some(Number.isNaN)) continue;
      const pts: Diem2[] = [];
      for (let e = 0; e < 4; e++) {
        const a = v[e]!;
        const b = v[(e + 1) % 4]!;
        if (a >= c !== b >= c) pts.push(cat(P[e]!, a, P[(e + 1) % 4]!, b));
      }
      if (pts.length === 2) segs.push([pts[0]!, pts[1]!]);
      else if (pts.length === 4) {
        // ô yên ngựa: ghép cặp theo giá trị ở tâm ô
        const tam = (v[0]! + v[1]! + v[2]! + v[3]!) / 4;
        if (tam >= c === v[0]! >= c) {
          segs.push([pts[0]!, pts[1]!], [pts[2]!, pts[3]!]);
        } else {
          segs.push([pts[0]!, pts[3]!], [pts[1]!, pts[2]!]);
        }
      }
    }
  }
  return segs;
}

/** k mức chia đều khoảng (a, b), không chứa hai đầu mút. */
export function cacMuc(a: number, b: number, k: number): number[] {
  return Array.from({ length: k }, (_, i) => a + ((b - a) * (i + 1)) / (k + 1));
}
