/**
 * Phép đếm (chương "Bài toán đếm" của Cấu trúc rời rạc): giai thừa, chỉnh hợp, tổ hợp, tổ hợp lặp,
 * hoán vị lặp, đếm nghiệm nguyên có cận, bù trừ (toàn ánh, mất thứ tự), Dirichlet, cây lựa chọn,
 * đường đi trên lưới, mã hoá sao–vạch.
 * Có test: tests/unit/cau-truc-roi-rac/dem.test.ts.
 */

export function giaiThua(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Số chỉnh hợp chập k của n: A_n^k = n!/(n−k)!. */
export function chinhHop(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

/** Số tổ hợp chập k của n: C_n^k. Tính bằng tích từng bước để luôn là số nguyên chính xác. */
export function toHop(n: number, k: number): number {
  if (k < 0 || k > n || n < 0) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Số tổ hợp lặp chập k của n loại: C(n + k − 1, k). */
export function toHopLap(n: number, k: number): number {
  if (n === 0) return k === 0 ? 1 : 0;
  return toHop(n + k - 1, k);
}

/** Số hoán vị lặp của một bộ có các nhóm giống nhau cỡ n1, n2, …: (Σ ni)!/(n1! n2! …). */
export function hoanViLap(nhom: number[]): number {
  let con = 0;
  let r = 1;
  for (const m of nhom) {
    for (let i = 1; i <= m; i++) {
      con += 1;
      r = (r * con) / i;
    }
  }
  return Math.round(r);
}

type Tren = (number | null)[];

/** Đếm trực tiếp (quy hoạch động) số nghiệm nguyên của x1 + … + xk = n với duoi[i] ≤ xi ≤ tren[i]. */
export function demNghiem(n: number, duoi: number[], tren: Tren = []): number {
  const k = duoi.length;
  const con = n - duoi.reduce((a, b) => a + b, 0);
  if (con < 0) return 0;
  // f[s] = số cách đạt tổng s (sau khi trừ cận dưới) bằng các biến đã xét
  let f = Array(con + 1).fill(0) as number[];
  f[0] = 1;
  for (let i = 0; i < k; i++) {
    const t = tren[i];
    const max = t === null || t === undefined ? con : Math.min(con, t - duoi[i]!);
    const g = Array(con + 1).fill(0) as number[];
    if (max >= 0)
      for (let s = 0; s <= con; s++) {
        if (!f[s]) continue;
        for (let v = 0; v <= max && s + v <= con; v++) g[s + v]! += f[s]!;
      }
    f = g;
  }
  return f[con]!;
}

export interface SoHangBuTru {
  /** chỉ số các biến bị ép vượt cận trên */
  vi_pham: number[];
  dau: 1 | -1;
  /** tổng còn lại sau khi trừ cận dưới và (cận trên + 1) của các biến vi phạm */
  con_lai: number;
  so: number;
}

/** Đếm nghiệm có cận trên bằng nguyên lý bù trừ; trả về từng số hạng để trình bày lời giải. */
export function demNghiemBuTru(n: number, duoi: number[], tren: Tren) {
  const k = duoi.length;
  const coCan = tren.flatMap((t, i) => (t === null || t === undefined ? [] : [i]));
  const goc = n - duoi.reduce((a, b) => a + b, 0);
  const so_hang: SoHangBuTru[] = [];
  for (let mask = 0; mask < 2 ** coCan.length; mask++) {
    const vi_pham = coCan.filter((_, j) => mask & (1 << j));
    const con_lai = goc - vi_pham.reduce((a, i) => a + (tren[i]! - duoi[i]! + 1), 0);
    const so = con_lai < 0 ? 0 : toHopLap(k, con_lai);
    so_hang.push({ vi_pham, dau: vi_pham.length % 2 === 0 ? 1 : -1, con_lai, so });
  }
  so_hang.sort((a, b) => a.vi_pham.length - b.vi_pham.length);
  return { so_hang, ketQua: so_hang.reduce((a, h) => a + h.dau * h.so, 0) };
}

/** Số toàn ánh từ tập m phần tử lên tập n phần tử: Σ (−1)^i C(n,i) (n−i)^m. */
export function soToanAnh(m: number, n: number): number {
  let r = 0;
  for (let i = 0; i <= n; i++) r += (i % 2 ? -1 : 1) * toHop(n, i) * (n - i) ** m;
  return r;
}

/** Số hoán vị của n phần tử không có điểm cố định (số mất thứ tự) D_n. */
export function soMatThuTu(n: number): number {
  let r = 0;
  for (let i = 0; i <= n; i++) r += ((i % 2 ? -1 : 1) * giaiThua(n)) / giaiThua(i);
  return Math.round(r);
}

/** |A ∪ B ∪ C| từ các lực lượng đơn, đôi một và ba. */
export function tongBuTru(don: number[], doi: number[], ba: number): number {
  return don.reduce((a, b) => a + b, 0) - doi.reduce((a, b) => a + b, 0) + ba;
}

/** Số lần một phần tử thuộc đúng r tập được đếm sau khi cộng/trừ các số hạng cấp 1..s của công thức bù trừ. */
export function boiSoDem(r: number, s: number): number {
  let t = 0;
  for (let i = 1; i <= s; i++) t += (i % 2 ? 1 : -1) * toHop(r, i);
  return t;
}

/** Nguyên lý Dirichlet: N vật vào k hộp thì có hộp chứa ít nhất ⌈N/k⌉ vật. */
export function dirichlet(N: number, k: number): number {
  return Math.ceil(N / k);
}

/** Cách xếp N vật vào k hộp "đều nhất" (hộp đầu nhận trước): mỗi hộp ⌊N/k⌋ hoặc ⌈N/k⌉. */
export function phanBoDeu(N: number, k: number): number[] {
  const q = Math.floor(N / k);
  const du = N % k;
  return Array.from({ length: k }, (_, i) => q + (i < du ? 1 : 0));
}

/**
 * Liệt kê các lá của cây lựa chọn (mỗi lá là một bộ chỉ số lựa chọn theo từng bước).
 * - cac_buoc: số nhánh của từng bước, các bước độc lập (quy tắc nhân);
 * - khong_lap + so_buoc: mỗi bước chọn một phần tử chưa dùng của tập {0..khong_lap−1} (chỉnh hợp).
 */
export function cayLuaChon(o: { cac_buoc?: number[]; khong_lap?: number; so_buoc?: number }): number[][] {
  const out: number[][] = [];
  const di = (bo: number[]) => {
    if (o.khong_lap !== undefined) {
      if (bo.length === (o.so_buoc ?? 0)) return void out.push(bo);
      for (let v = 0; v < o.khong_lap; v++) if (!bo.includes(v)) di([...bo, v]);
    } else {
      const cb = o.cac_buoc ?? [];
      if (bo.length === cb.length) return void out.push(bo);
      for (let v = 0; v < cb[bo.length]!; v++) di([...bo, v]);
    }
  };
  di([]);
  return out;
}

/** b[i][j] = số đường đi từ (0,0) tới (i,j) chỉ đi sang phải (i+1) hoặc lên (j+1), tránh các điểm cấm. */
export function bangDuongDi(rong: number, cao: number, cam: [number, number][] = []): number[][] {
  const laCam = (i: number, j: number) => cam.some(([a, b]) => a === i && b === j);
  const b = Array.from({ length: rong + 1 }, () => Array(cao + 1).fill(0) as number[]);
  for (let i = 0; i <= rong; i++)
    for (let j = 0; j <= cao; j++) {
      if (laCam(i, j)) continue;
      if (i === 0 && j === 0) b[0]![0] = 1;
      else b[i]![j] = (i > 0 ? b[i - 1]![j]! : 0) + (j > 0 ? b[i]![j - 1]! : 0);
    }
  return b;
}

/** Một đường ngẫu nhiên từ (0,0) tới (rong,cao) tránh điểm cấm, lấy đều trên mọi đường đó: đi ngược từ đích, chọn ô trước theo tỉ lệ số đường. Xâu rỗng nếu không có đường. */
function doanNgauNhien(rong: number, cao: number, cam: [number, number][], rand: () => number): string | null {
  const b = bangDuongDi(rong, cao, cam);
  if (b[rong]![cao]! === 0) return null;
  const buoc: string[] = [];
  let i = rong;
  let j = cao;
  while (i > 0 || j > 0) {
    const trai = i > 0 ? b[i - 1]![j]! : 0;
    const duoi = j > 0 ? b[i]![j - 1]! : 0;
    if (rand() * (trai + duoi) < trai) {
      buoc.push('→');
      i--;
    } else {
      buoc.push('↑');
      j--;
    }
  }
  return buoc.reverse().join('');
}

/** Đường ngẫu nhiên đều trên mọi đường từ (0,0) tới (rong,cao) tránh `cam` và (nếu có) đi qua `qua`; '' nếu không có đường nào. */
export function duongNgauNhien(
  rong: number,
  cao: number,
  cam: [number, number][],
  qua: [number, number] | null,
  rand: () => number = Math.random,
): string {
  if (!qua) return doanNgauNhien(rong, cao, cam, rand) ?? '';
  const [qx, qy] = qua;
  if (qx < 0 || qy < 0 || qx > rong || qy > cao) return '';
  const dau = doanNgauNhien(qx, qy, cam, rand);
  const camSau = cam.map(([a, c]) => [a - qx, c - qy] as [number, number]).filter(([a, c]) => a >= 0 && c >= 0);
  const sau = doanNgauNhien(rong - qx, cao - qy, camSau, rand);
  return dau === null || sau === null ? '' : dau + sau;
}

/** Nghiệm (x1, …, xk) ↦ xâu gồm x1 sao, vạch, x2 sao, vạch, … */
export function maHoaSaoVach(x: number[]): string {
  return x.map((v) => '*'.repeat(v)).join('|');
}

export function giaiMaSaoVach(s: string): number[] {
  return s.split('|').map((p) => p.length);
}
