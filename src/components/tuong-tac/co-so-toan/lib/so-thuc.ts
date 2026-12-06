/**
 * Số hữu tỉ chính xác (BigInt) cho bài Tiên đề số thực: lỗ hổng của Q tại √2
 * và cách dựng một phân số m/n trong khoảng (a, b) bằng tính chất Archimedes.
 */
export interface HuuTi {
  p: bigint;
  q: bigint;
}

const abs = (x: bigint) => (x < 0n ? -x : x);
function ucln(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Phân số p/q tối giản, mẫu dương. */
export function huuTi(p: bigint, q: bigint): HuuTi {
  if (q === 0n) throw new Error('Mẫu số bằng 0');
  if (q < 0n) {
    p = -p;
    q = -q;
  }
  const d = ucln(p, q) || 1n;
  return { p: p / d, q: q / d };
}

/** Đọc "3/2", "-2", "1,5" hoặc "1.414"; trả null nếu không đọc được. */
export function docHuuTi(s: string): HuuTi | null {
  const t = s.trim().replace(/\s+/g, '');
  let m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m) return BigInt(m[2]) === 0n ? null : huuTi(BigInt(m[1]), BigInt(m[2]));
  m = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(t);
  if (!m) return null;
  const le = m[3] ?? '';
  const p = BigInt(m[2] + le) * (m[1] ? -1n : 1n);
  return huuTi(p, 10n ** BigInt(le.length));
}

export const vietHuuTi = (r: HuuTi) => (r.q === 1n ? String(r.p) : `${r.p}/${r.q}`);

/** Viết thập phân với `chuSo` chữ số sau dấu phẩy, cắt bớt về phía 0 (không làm tròn). */
export function vietThapPhan(r: HuuTi, chuSo: number): string {
  const am = r.p < 0n;
  const N = (abs(r.p) * 10n ** BigInt(chuSo)) / r.q;
  let s = N.toString().padStart(chuSo + 1, '0');
  if (chuSo > 0) s = `${s.slice(0, -chuSo)},${s.slice(-chuSo)}`;
  return (am && N !== 0n ? '-' : '') + s;
}

const so = (a: bigint, b: bigint) => (a > b ? 1 : a < b ? -1 : 0);

/** Dấu của r² − 2 (không bao giờ bằng 0 vì √2 vô tỉ). */
export const dauBinhPhuongTru2 = (r: HuuTi) => so(r.p * r.p, 2n * r.q * r.q);

/**
 * s = (2r + 2)/(r + 2) với r > 0. Vì s − r = (2 − r²)/(r + 2) và s² − 2 = 2(r² − 2)/(r + 2)²:
 * nếu r² > 2 thì s < r và s² > 2 (chặn trên hữu tỉ nhỏ hơn); nếu r² < 2 thì s > r và s² < 2.
 */
export function buocGanCan2(r: HuuTi): HuuTi {
  if (r.p <= 0n) throw new Error('Cần r > 0');
  return huuTi(2n * r.p + 2n * r.q, r.p + 2n * r.q);
}

function canNguyen(n: bigint): bigint {
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}

/** a = ⌊√2·10^k⌋/10^k (a² < 2) và b = a + 10^{−k} (b² > 2). */
export function xapXiCan2(k: number) {
  const q = 10n ** BigInt(k);
  const m = canNguyen(2n * q * q);
  const a = huuTi(m, q);
  const b = huuTi(m + 1n, q);
  return { a, b, duoi: vietThapPhan(a, k), tren: vietThapPhan(b, k) };
}

/**
 * Chứng minh Q trù mật: n là số tự nhiên nhỏ nhất với n(b − a) > 1 (có theo Archimedes),
 * m = ⌊na⌋ + 1; khi đó na < m ≤ na + 1 < nb nên a < m/n < b.
 * Dung sai nhỏ để bù sai số dấu phẩy động khi b − a là số thập phân "tròn".
 */
export function phanSoTrongKhoang(a: number, b: number): { n: number; m: number } {
  if (!(a < b)) throw new Error('Cần a < b');
  let n = Math.floor((1 / (b - a)) * (1 + 1e-12) + 1e-7) + 1;
  for (;;) {
    const m = Math.floor(n * a + 1e-9) + 1;
    if (m / n > a && m / n < b) return { n, m };
    n++;
  }
}
