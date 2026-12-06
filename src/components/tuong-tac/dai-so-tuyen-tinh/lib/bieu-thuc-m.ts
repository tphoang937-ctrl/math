/**
 * Đa thức một biến (tham số m) với hệ số hữu tỉ: đọc từ chuỗi như "2m-1", "m^2 - 1", "-5m",
 * tính giá trị chính xác tại một phân số. Dùng cho hệ phương trình có tham số.
 */
import { ps, cong, nhan, laKhong, laMot, bang, am, toTex, KHONG, docPhanSo, type PhanSo } from './phan-so';

/** heSo[k] là hệ số của m^k. */
export type DaThuc = PhanSo[];

export function docDaThuc(s: string, bien = 'm'): DaThuc | null {
  const x = s.replace(/\s+/g, '').replace(/−/g, '-').replace(/\*/g, '');
  if (!x) return null;
  const re = new RegExp(`^([+-]?)(\\d+(?:[.,]\\d+)?(?:/\\d+)?)?(${bien}(?:\\^(\\d+))?)?`);
  const heSo: DaThuc = [];
  let i = 0;
  while (i < x.length) {
    const m = re.exec(x.slice(i));
    if (!m || m[0] === '' || m[0] === '+' || m[0] === '-') return null;
    if (i > 0 && !m[1]) return null; // các hạng tử phải nối bằng dấu + hoặc −
    if (!m[2] && !m[3]) return null;
    let k = m[2] ? docPhanSo(m[2]) : ps(1);
    if (!k) return null;
    if (m[1] === '-') k = am(k);
    const bac = m[3] ? (m[4] ? Number(m[4]) : 1) : 0;
    if (m[3] && m[3].includes('^') && !m[4]) return null;
    while (heSo.length <= bac) heSo.push(KHONG);
    heSo[bac] = cong(heSo[bac]!, k);
    i += m[0].length;
  }
  return heSo;
}

export function giaTri(p: DaThuc, m: PhanSo): PhanSo {
  let s = KHONG;
  for (let k = p.length - 1; k >= 0; k--) s = cong(nhan(s, m), p[k]!);
  return s;
}

export function daThucTex(p: DaThuc, bien = 'm'): string {
  const parts: string[] = [];
  for (let k = p.length - 1; k >= 0; k--) {
    const c = p[k]!;
    if (laKhong(c)) continue;
    const neg = c.t < 0n;
    const a = neg ? am(c) : c;
    const luyThua = k === 0 ? '' : k === 1 ? bien : `${bien}^{${k}}`;
    const heSo = k > 0 && laMot(a) ? '' : toTex(a);
    const term = `${heSo}${luyThua}`;
    if (parts.length === 0) parts.push(neg ? `-${term}` : term);
    else parts.push(neg ? `- ${term}` : `+ ${term}`);
  }
  return parts.length ? parts.join(' ') : '0';
}

/** Đa thức hằng (không chứa m)? */
export const laHang = (p: DaThuc) => p.slice(1).every(laKhong);
export const bangDaThuc = (p: DaThuc, q: DaThuc) => {
  const n = Math.max(p.length, q.length);
  for (let k = 0; k < n; k++) if (!bang(p[k] ?? KHONG, q[k] ?? KHONG)) return false;
  return true;
};
