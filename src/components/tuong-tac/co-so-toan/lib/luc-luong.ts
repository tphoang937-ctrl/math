/**
 * Lực lượng của tập hợp: đường chéo Cantor, đếm số hữu tỉ dương theo đường zigzag,
 * song ánh Cantor N × N → N.
 * Số trong (0; 1) được biểu diễn bằng xâu chữ số sau dấu phẩy ("5123" là 0,5123…).
 */

/** Quy tắc đổi chữ số của đường chéo: 5 → 4, chữ số khác → 5. Chỉ dùng 4 và 5 để số dựng được có khai triển duy nhất. */
export const chuSoMoi = (d: number): number => (d === 5 ? 4 : 5);

/** Chữ số thứ n (đếm từ 0) của số thứ n trong danh sách. */
export function duongCheo(ds: string[]): number[] {
  return ds.map((x, n) => Number(x[n]));
}

/** Các chữ số của số y dựng bằng đường chéo, sau k bước (mặc định: đủ cả danh sách). */
export function dungSoCantor(ds: string[], k = ds.length): string {
  return duongCheo(ds.slice(0, k))
    .map(chuSoMoi)
    .join('');
}

/** Vị trí đầu tiên hai xâu chữ số khác nhau (trên phần chiều dài chung), −1 nếu trùng. */
export function viTriKhac(a: string, b: string): number {
  const m = Math.min(a.length, b.length);
  for (let i = 0; i < m; i++) if (a[i] !== b[i]) return i;
  return -1;
}

/** k chữ số đầu sau dấu phẩy của p/q, với 0 ≤ p < q (chia tay, cắt không làm tròn). */
export function khaiTrien(p: number, q: number, k: number): string {
  if (!(q > 0) || p < 0 || p >= q) throw new RangeError('Cần 0 ≤ p < q');
  let r = p;
  let s = '';
  for (let i = 0; i < k; i++) {
    r *= 10;
    s += Math.floor(r / q);
    r %= q;
  }
  return s;
}

/** Bộ sinh số giả ngẫu nhiên mulberry32: cùng hạt giống cho cùng dãy. */
function sinh(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n xâu, mỗi xâu k chữ số ngẫu nhiên (theo hạt giống). */
export function danhSachNgauNhien(n: number, k: number, seed: number): string[] {
  const r = sinh(seed);
  return Array.from({ length: n }, () => Array.from({ length: k }, () => Math.floor(r() * 10)).join(''));
}

export function ucln(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export interface PhanSo {
  p: number;
  q: number;
}

/**
 * n ô đầu tiên (p, q), p, q ≥ 1, theo đường zigzag: đi hết đường chéo p + q = 2, rồi 3, 4…;
 * đường chéo có p + q lẻ đi theo chiều p tăng, chẵn thì p giảm.
 */
export function thuTuZigzag(n: number): PhanSo[] {
  const kq: PhanSo[] = [];
  for (let s = 2; kq.length < n; s++) {
    for (let i = 1; i < s && kq.length < n; i++) {
      const p = s % 2 === 1 ? i : s - i;
      kq.push({ p, q: s - p });
    }
  }
  return kq;
}

/** n số hữu tỉ dương đầu tiên theo đường zigzag, bỏ qua phân số chưa tối giản. */
export function dayHuuTiDuong(n: number): PhanSo[] {
  const kq: PhanSo[] = [];
  for (let s = 2; kq.length < n; s++) {
    for (let i = 1; i < s && kq.length < n; i++) {
      const p = s % 2 === 1 ? i : s - i;
      const q = s - p;
      if (ucln(p, q) === 1) kq.push({ p, q });
    }
  }
  return kq;
}

/** Song ánh Cantor π: N × N → N, π(m, n) = (m + n)(m + n + 1)/2 + n. */
export const capCantor = (m: number, n: number): number => ((m + n) * (m + n + 1)) / 2 + n;

/** Ánh xạ ngược của π. */
export function boCapCantor(k: number): [number, number] {
  let s = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);
  while ((s * (s + 1)) / 2 > k) s--;
  while (((s + 1) * (s + 2)) / 2 <= k) s++;
  const n = k - (s * (s + 1)) / 2;
  return [s - n, n];
}
