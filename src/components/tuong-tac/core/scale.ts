/** Chuyển đổi giữa toạ độ toán (x, y) và toạ độ điểm ảnh SVG. */
export interface Scale {
  width: number;
  height: number;
  x: [number, number];
  y: [number, number];
  /** toạ độ toán → px */
  px: (x: number) => number;
  py: (y: number) => number;
  /** px → toạ độ toán */
  ix: (px: number) => number;
  iy: (py: number) => number;
  /** độ dài toán → px theo phương ngang/dọc */
  sx: (d: number) => number;
  sy: (d: number) => number;
}

export function makeScale(
  x: [number, number],
  y: [number, number],
  width: number,
  height: number,
): Scale {
  const kx = width / (x[1] - x[0]);
  const ky = height / (y[1] - y[0]);
  return {
    width,
    height,
    x,
    y,
    px: (v) => (v - x[0]) * kx,
    py: (v) => height - (v - y[0]) * ky,
    ix: (p) => x[0] + p / kx,
    iy: (p) => y[0] + (height - p) / ky,
    sx: (d) => d * kx,
    sy: (d) => d * ky,
  };
}

/** Bước chia trục "đẹp" (1, 2, 5 × 10^k) cho khoảng [a, b] với khoảng target vạch. */
export function niceStep(a: number, b: number, target = 8): number {
  const raw = Math.abs(b - a) / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

export function ticks(a: number, b: number, target = 8): number[] {
  const s = niceStep(a, b, target);
  const out: number[] = [];
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) out.push(Math.round(v / s) * s);
  return out;
}
