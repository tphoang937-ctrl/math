/**
 * Số hữu tỉ chính xác (tử/mẫu bigint, luôn rút gọn, mẫu dương).
 * Dùng cho khử Gauss, định thức, nghịch đảo để minh hoạ hiện đúng phân số như khi làm tay.
 */
export interface PhanSo {
  readonly t: bigint;
  readonly m: bigint;
}

const abs = (x: bigint) => (x < 0n ? -x : x);
function ucln(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function taoPhanSo(t: bigint, m: bigint): PhanSo {
  if (m === 0n) throw new Error('Phân số có mẫu bằng 0');
  if (m < 0n) {
    t = -t;
    m = -m;
  }
  const g = ucln(t, m) || 1n;
  return { t: t / g, m: m / g };
}

/** ps(3) = 3, ps(6, -4) = −3/2. */
export function ps(t: number | bigint, m: number | bigint = 1): PhanSo {
  if (typeof t === 'number' && !Number.isInteger(t)) return tuSoThuc(t);
  return taoPhanSo(BigInt(t), BigInt(m));
}

/** Đổi số thực hữu hạn chữ số thập phân (0.25, −1.5) sang phân số. */
function tuSoThuc(x: number): PhanSo {
  if (!Number.isFinite(x)) throw new Error(`Không đổi được ${x} sang phân số`);
  const s = x.toString();
  if (/e/i.test(s)) throw new Error(`Không đổi được ${x} sang phân số`);
  const [nguyen, thapPhan = ''] = s.split('.');
  return taoPhanSo(BigInt(nguyen + thapPhan), 10n ** BigInt(thapPhan.length));
}

export const KHONG = ps(0);
export const MOT = ps(1);

export const cong = (a: PhanSo, b: PhanSo) => taoPhanSo(a.t * b.m + b.t * a.m, a.m * b.m);
export const tru = (a: PhanSo, b: PhanSo) => taoPhanSo(a.t * b.m - b.t * a.m, a.m * b.m);
export const nhan = (a: PhanSo, b: PhanSo) => taoPhanSo(a.t * b.t, a.m * b.m);
export const am = (a: PhanSo): PhanSo => ({ t: -a.t, m: a.m });
export function nghichDao(a: PhanSo): PhanSo {
  if (a.t === 0n) throw new Error('Không chia cho 0 được');
  return taoPhanSo(a.m, a.t);
}
export const chia = (a: PhanSo, b: PhanSo) => nhan(a, nghichDao(b));
export const bang = (a: PhanSo, b: PhanSo) => a.t === b.t && a.m === b.m;
export const laKhong = (a: PhanSo) => a.t === 0n;
export const laMot = (a: PhanSo) => a.t === 1n && a.m === 1n;
export const toNumber = (a: PhanSo) => Number(a.t) / Number(a.m);

/** Văn bản thường, dấu trừ Unicode: "−3/2". */
export function toText(a: PhanSo): string {
  const s = a.m === 1n ? `${abs(a.t)}` : `${abs(a.t)}/${a.m}`;
  return a.t < 0n ? `−${s}` : s;
}

/** LaTeX: "-\frac{3}{2}". */
export function toTex(a: PhanSo): string {
  const s = a.m === 1n ? `${abs(a.t)}` : `\\frac{${abs(a.t)}}{${a.m}}`;
  return a.t < 0n ? `-${s}` : s;
}

/** Đọc "3/4", "-2", "−1/2", "0,25", "1.5". Trả null nếu không hợp lệ. */
export function docPhanSo(s: string): PhanSo | null {
  const x = s.trim().replace('−', '-').replace(',', '.');
  let m = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(x);
  if (m) return BigInt(m[2]!) === 0n ? null : taoPhanSo(BigInt(m[1]!), BigInt(m[2]!));
  m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(x);
  if (m) {
    const tp = m[3] ?? '';
    const t = BigInt(m[2]! + tp) * (m[1] ? -1n : 1n);
    return taoPhanSo(t, 10n ** BigInt(tp.length));
  }
  return null;
}
