/**
 * Trị riêng, vectơ riêng, chéo hoá.
 * - Phần chính xác (phân số): đa thức đặc trưng det(A − λI), nghiệm hữu tỉ, không gian riêng, P và D.
 * - Phần số thực cho minh hoạ 2×2: trị riêng thực và vectơ riêng đơn vị.
 */
import { ps, cong, tru, nhan, chia, am, laKhong, KHONG, MOT, type PhanSo } from './phan-so';
import { donVi, nhanMaTran, type MaTran } from './ma-tran';
import { coSoKhongGianNghiem, type VecTo } from './khong-gian';
import type { DaThuc } from './bieu-thuc-m';

const vet = (a: MaTran) => a.reduce((s, h, i) => cong(s, h[i]!), KHONG);

/** Hệ số của det(A − λI) theo luỹ thừa tăng của λ (thuật toán Faddeev–LeVerrier, chính xác). */
export function daThucDacTrung(A: MaTran): DaThuc {
  const n = A.length;
  // c[k]: hệ số λ^k của det(λI − A), c[n] = 1
  const c: PhanSo[] = Array.from({ length: n + 1 }, () => KHONG);
  c[n] = MOT;
  let M: MaTran = A.map((h) => h.map(() => KHONG));
  const I = donVi(n);
  for (let k = 1; k <= n; k++) {
    const AM = nhanMaTran(A, M);
    M = AM.map((h, i) => h.map((x, j) => cong(x, nhan(c[n - k + 1]!, I[i]![j]!))));
    c[n - k] = am(chia(vet(nhanMaTran(A, M)), ps(k)));
  }
  return n % 2 === 0 ? c : c.map(am);
}

const absB = (x: bigint) => (x < 0n ? -x : x);
const gcdB = (a: bigint, b: bigint): bigint => (b === 0n ? absB(a) : gcdB(b, a % b));
const uoc = (x: bigint) => {
  const r: bigint[] = [];
  const a = absB(x);
  for (let d = 1n; d * d <= a; d++)
    if (a % d === 0n) {
      r.push(d);
      if (d * d !== a) r.push(a / d);
    }
  return r;
};

/** Chia đa thức cho (λ − r) bằng sơ đồ Horner; trả về thương và số dư. */
function chiaHorner(p: DaThuc, r: PhanSo): { thuong: DaThuc; du: PhanSo } {
  const n = p.length - 1;
  const q: PhanSo[] = Array.from({ length: n }, () => KHONG);
  let s = KHONG;
  for (let k = n; k >= 1; k--) {
    s = cong(nhan(s, r), p[k]!);
    q[k - 1] = s;
  }
  return { thuong: q, du: cong(nhan(s, r), p[0]!) };
}

const catBacCao = (p: DaThuc) => {
  const q = [...p];
  while (q.length > 1 && laKhong(q[q.length - 1]!)) q.pop();
  return q;
};

export interface NghiemBoi {
  gia_tri: PhanSo;
  boi: number;
}

/** Mọi nghiệm hữu tỉ của đa thức (hệ số hữu tỉ), kèm bội, xếp tăng dần. Nghiệm vô tỉ, phức bị bỏ qua. */
export function nghiemHuuTi(p0: DaThuc): NghiemBoi[] {
  let p = catBacCao(p0);
  const kq: NghiemBoi[] = [];
  let boi0 = 0;
  while (p.length > 1 && laKhong(p[0]!)) {
    p = p.slice(1);
    boi0++;
  }
  if (boi0 > 0) kq.push({ gia_tri: KHONG, boi: boi0 });
  if (p.length > 1) {
    const mau = p.reduce((m, x) => (m * x.m) / gcdB(m, x.m), 1n);
    const nguyen = p.map((x) => (x.t * mau) / x.m);
    const ungVien: PhanSo[] = [];
    for (const a of uoc(nguyen[0]!)) for (const b of uoc(nguyen[nguyen.length - 1]!)) ungVien.push(ps(a, b), ps(-a, b));
    const daXet = new Set<string>();
    for (const r of ungVien) {
      const khoa = `${r.t}/${r.m}`;
      if (daXet.has(khoa)) continue;
      daXet.add(khoa);
      let boi = 0;
      for (;;) {
        if (p.length < 2) break;
        const { thuong, du } = chiaHorner(p, r);
        if (!laKhong(du)) break;
        p = thuong;
        boi++;
      }
      if (boi > 0) kq.push({ gia_tri: r, boi });
    }
  }
  return kq.sort((x, y) => Number(x.gia_tri.t * y.gia_tri.m - y.gia_tri.t * x.gia_tri.m));
}

export interface TriRiengChinhXac {
  gia_tri: PhanSo;
  boiDaiSo: number;
  /** cơ sở của không gian riêng E(λ) = N(A − λI); số phần tử là bội hình học */
  coSo: VecTo[];
}

export interface KetQuaCheoHoa {
  daThuc: DaThuc;
  triRieng: TriRiengChinhXac[];
  /** tổng bội các nghiệm hữu tỉ bằng n (đa thức tách được trên ℚ) */
  duNghiemHuuTi: boolean;
  cheoHoaDuoc: boolean;
  P: MaTran | null;
  D: MaTran | null;
}

export function phanTichCheoHoa(A: MaTran): KetQuaCheoHoa {
  const n = A.length;
  const daThuc = daThucDacTrung(A);
  const triRieng = nghiemHuuTi(daThuc).map(({ gia_tri, boi }) => ({
    gia_tri,
    boiDaiSo: boi,
    coSo: coSoKhongGianNghiem(A.map((h, i) => h.map((x, j) => (i === j ? tru(x, gia_tri) : x)))),
  }));
  const duNghiemHuuTi = triRieng.reduce((s, t) => s + t.boiDaiSo, 0) === n;
  const cheoHoaDuoc = duNghiemHuuTi && triRieng.every((t) => t.coSo.length === t.boiDaiSo);
  if (!cheoHoaDuoc) return { daThuc, triRieng, duNghiemHuuTi, cheoHoaDuoc, P: null, D: null };
  const cot = triRieng.flatMap((t) => t.coSo);
  const cheo = triRieng.flatMap((t) => t.coSo.map(() => t.gia_tri));
  const P: MaTran = Array.from({ length: n }, (_, i) => cot.map((v) => v[i]!));
  const D: MaTran = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? cheo[i]! : KHONG)));
  return { daThuc, triRieng, duNghiemHuuTi, cheoHoaDuoc, P, D };
}

export interface TriRiengSo {
  gia_tri: number;
  /** vectơ riêng đơn vị */
  vecto: [number, number];
  /** A = λI: mọi vectơ khác 0 đều là vectơ riêng */
  moiPhuong?: boolean;
}

const EPS = 1e-9;
const donViHoa = (v: [number, number]): [number, number] => {
  const d = Math.hypot(v[0], v[1]);
  return [v[0] / d + 0, v[1] / d + 0];
};
/** Một vectơ khác 0 trong hạt nhân của ma trận 2×2 hạng 1. */
const hatNhan2 = ([[p, q], [r, s]]: number[][] & [[number, number], [number, number]]): [number, number] =>
  Math.abs(p) + Math.abs(q) > EPS ? donViHoa([-q, p]) : donViHoa([-s, r]);

/** Trị riêng thực (giảm dần) và vectơ riêng của ma trận 2×2 số thực. */
export function triRieng2(A: number[][]): TriRiengSo[] {
  const [[a, b], [c, d]] = A as [[number, number], [number, number]];
  const tr = a + d;
  const det = a * d - b * c;
  const delta = tr * tr - 4 * det;
  const vecto = (l: number) =>
    hatNhan2([
      [a - l, b],
      [c, d - l],
    ]);
  if (delta < -EPS) return [];
  if (Math.abs(delta) <= EPS) {
    const l = tr / 2;
    if (Math.abs(a - l) + Math.abs(b) + Math.abs(c) + Math.abs(d - l) <= EPS) return [{ gia_tri: l, vecto: [1, 0], moiPhuong: true }];
    return [{ gia_tri: l, vecto: vecto(l) }];
  }
  const can = Math.sqrt(delta);
  return [(tr + can) / 2, (tr - can) / 2].map((l) => ({ gia_tri: l, vecto: vecto(l) }));
}
