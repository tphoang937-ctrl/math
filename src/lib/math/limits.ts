/**
 * Công cụ số cho giới hạn: kiểm tra một δ có "đạt" với ε hay không,
 * tìm δ lớn nhất (xấp xỉ), và tìm chỉ số N cho giới hạn dãy số.
 *
 * Đây là công cụ minh hoạ bằng lấy mẫu, KHÔNG phải chứng minh: lời giải
 * chặt chẽ trong bài học vẫn phải chứng minh bằng bất đẳng thức.
 */

/** Các điểm 0 < t ≤ dMax, dày gần 0 (thang log) và đều trên cả khoảng. */
export function probeOffsets(dMax: number, uniform = 2000, logCount = 1500, tMin = 1e-9): number[] {
  const ts: number[] = [];
  for (let i = 1; i <= uniform; i++) ts.push((dMax * i) / uniform);
  const l0 = Math.log10(tMin);
  const l1 = Math.log10(dMax);
  for (let i = 0; i < logCount; i++) ts.push(10 ** (l0 + ((l1 - l0) * i) / (logCount - 1)));
  return ts.sort((p, q) => p - q);
}

export interface DeltaCheck {
  ok: boolean;
  /** một điểm x vi phạm |f(x) − L| < ε (nếu có) */
  witness?: number;
}

/**
 * Kiểm tra (bằng lấy mẫu): với mọi x mà 0 < |x − a| < δ thì |f(x) − L| < ε ?
 * `side`: 'hai-phia' | 'trai' | 'phai' (giới hạn một phía chỉ xét một bên).
 * Điểm ngoài miền xác định (NaN) được bỏ qua, đúng với định nghĩa giới hạn
 * trên miền xác định.
 */
export function checkDelta(
  f: (x: number) => number,
  a: number,
  L: number,
  eps: number,
  delta: number,
  side: Side = 'hai-phia',
): DeltaCheck {
  const ts = probeOffsets(delta * (1 - 1e-12));
  for (const t of ts) {
    for (const x of pointsAt(a, t, side)) {
      const y = f(x);
      if (Number.isNaN(y)) continue;
      if (!(Math.abs(y - L) < eps)) return { ok: false, witness: x };
    }
  }
  return { ok: true };
}

export type Side = 'hai-phia' | 'trai' | 'phai';

function pointsAt(a: number, t: number, side: Side): number[] {
  if (side === 'trai') return [a - t];
  if (side === 'phai') return [a + t];
  return [a - t, a + t];
}

/**
 * δ lớn nhất (xấp xỉ, trong (0, dMax]) sao cho định nghĩa ε–δ thoả.
 * Trả về null nếu không tìm được δ ≥ 1e-6: dấu hiệu L không phải giới hạn
 * (hoặc giới hạn không tồn tại).
 */
export function findDeltaMax(
  f: (x: number) => number,
  a: number,
  L: number,
  eps: number,
  dMax = 2,
  side: Side = 'hai-phia',
): number | null {
  const bad = (t: number) =>
    pointsAt(a, t, side).some((x) => {
      const y = f(x);
      return !Number.isNaN(y) && !(Math.abs(y - L) < eps);
    });
  const ts = probeOffsets(dMax);
  let lastGood = 0;
  let firstBad: number | null = null;
  for (const t of ts) {
    if (bad(t)) {
      firstBad = t;
      break;
    }
    lastGood = t;
  }
  if (firstBad === null) return dMax;
  // tinh chỉnh biên bằng chia đôi
  let lo = lastGood;
  let hi = firstBad;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (bad(m)) hi = m;
    else lo = m;
  }
  return hi < 1e-6 ? null : hi;
}

/**
 * Chỉ số N nhỏ nhất trong [1, nCheck] sao cho |a_n − L| < ε với mọi N ≤ n ≤ nCheck.
 * Trả về null nếu vẫn còn số hạng vi phạm ở nửa sau của phạm vi kiểm tra
 * (n > nCheck/2): khi đó không đủ bằng chứng là đuôi dãy nằm trong dải, và
 * thường là dãy không hội tụ về L (ví dụ (−1)ⁿ có số hạng vi phạm xen kẽ mãi).
 */
export function findN(a: (n: number) => number, L: number, eps: number, nCheck = 100000): number | null {
  let lastBad = 0;
  for (let n = 1; n <= nCheck; n++) {
    if (!(Math.abs(a(n) - L) < eps)) lastBad = n;
  }
  if (lastBad > nCheck / 2) return null;
  return lastBad + 1;
}

/** Tất cả a_n với N ≤ n ≤ nTo có nằm trong dải (L − ε, L + ε) không. */
export function tailInBand(a: (n: number) => number, L: number, eps: number, N: number, nTo: number): boolean {
  for (let n = Math.max(1, N); n <= nTo; n++) if (!(Math.abs(a(n) - L) < eps)) return false;
  return true;
}
