/**
 * Lấy mẫu đồ thị hàm số thành các đường gấp khúc, tự ngắt tại điểm gián đoạn
 * (nhảy, tiệm cận đứng, ngoài miền xác định) để không vẽ "cột đứng" giả.
 */
export type Pt = [number, number];

export interface SampleOptions {
  samples?: number;
  /** khoảng giá trị y đang nhìn, dùng để nhận biết bước nhảy lớn */
  yRange?: [number, number];
}

export function samplePath(
  f: (x: number) => number,
  x0: number,
  x1: number,
  opts: SampleOptions = {},
): Pt[][] {
  const n = opts.samples ?? 400;
  const [yMin, yMax] = opts.yRange ?? [-Infinity, Infinity];
  const span = Number.isFinite(yMax - yMin) ? yMax - yMin : 10;
  const clipLo = yMin - span * 2;
  const clipHi = yMax + span * 2;
  const jumpTol = span * 0.02;

  const paths: Pt[][] = [];
  let cur: Pt[] = [];
  const flush = () => {
    if (cur.length > 1) paths.push(cur);
    cur = [];
  };
  const ok = (y: number) => Number.isFinite(y) && y > clipLo && y < clipHi;

  let px = x0;
  let py = f(x0);
  if (ok(py)) cur.push([px, py]);
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    if (!ok(y)) {
      flush();
    } else if (ok(py) && Math.abs(y - py) > jumpTol && isJump(f, px, x, jumpTol)) {
      flush();
      cur.push([x, y]);
    } else {
      cur.push([x, y]);
    }
    px = x;
    py = y;
  }
  flush();
  return paths;
}

/**
 * Chia đôi khoảng [a,b] để xem chênh lệch giá trị có co lại (hàm dốc nhưng liên tục)
 * hay giữ nguyên (gián đoạn) khi khoảng nhỏ dần.
 */
export function isJump(f: (x: number) => number, a: number, b: number, tol: number): boolean {
  let fa = f(a);
  let fb = f(b);
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (!Number.isFinite(fm)) return true;
    if (Math.abs(fm - fa) >= Math.abs(fb - fm)) {
      b = m;
      fb = fm;
    } else {
      a = m;
      fa = fm;
    }
    if (b - a < 1e-12) break;
  }
  return Math.abs(fb - fa) > tol;
}
