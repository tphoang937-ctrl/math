/**
 * Định thức: phần bù, khai triển Laplace, quy tắc Sarrus, biến đổi về tam giác.
 * Mọi phép tính dùng phân số chính xác.
 */
import { am, cong, laKhong, nhan, tru, KHONG, MOT, type PhanSo } from './phan-so';
import { co, dinhThuc, type MaTran } from './ma-tran';
import { khuGauss, type PhepBienDoi } from './khu-gauss';

/** Ma trận con bỏ hàng i, cột j (đánh số từ 0). */
export function phanBu(a: MaTran, i: number, j: number): MaTran {
  return a.filter((_, r) => r !== i).map((h) => h.filter((_, c) => c !== j));
}

const dauCua = (i: number, j: number): 1 | -1 => ((i + j) % 2 === 0 ? 1 : -1);

/** Phần bù đại số A_ij = (−1)^(i+j) · det(M_ij). */
export function phanBuDaiSo(a: MaTran, i: number, j: number): PhanSo {
  const d = dinhThuc(phanBu(a, i, j));
  return dauCua(i, j) === 1 ? d : am(d);
}

export type TheoDong = { hang: number } | { cot: number };

export interface SoHangKhaiTrien {
  i: number;
  j: number;
  phanTu: PhanSo;
  dau: 1 | -1;
  phanBu: MaTran;
  dinhThucCon: PhanSo;
  /** phanTu · dau · dinhThucCon */
  giaTri: PhanSo;
}

/** Khai triển Laplace theo một hàng hoặc một cột. */
export function khaiTrien(a: MaTran, theo: TheoDong): { soHang: SoHangKhaiTrien[]; tong: PhanSo } {
  const [m, n] = co(a);
  if (m !== n) throw new Error(`Định thức chỉ định nghĩa cho ma trận vuông (đang là ${m}×${n})`);
  const viTri = Array.from({ length: n }, (_, k) => ('hang' in theo ? [theo.hang, k] : [k, theo.cot]) as [number, number]);
  const soHang = viTri.map(([i, j]) => {
    const pb = phanBu(a, i, j);
    const dinhThucCon = n === 1 ? MOT : dinhThuc(pb);
    const dau = dauCua(i, j);
    const phanTu = a[i]![j]!;
    const g = nhan(phanTu, dinhThucCon);
    return { i, j, phanTu, dau, phanBu: pb, dinhThucCon, giaTri: dau === 1 ? g : am(g) };
  });
  return { soHang, tong: soHang.reduce((s, x) => cong(s, x.giaTri), KHONG) };
}

/** Hàng hoặc cột có nhiều số 0 nhất; hoà thì ưu tiên hàng, rồi chỉ số nhỏ. */
export function goiYKhaiTrien(a: MaTran): TheoDong {
  const n = a.length;
  let tot: TheoDong = { hang: 0 };
  let max = -1;
  for (let k = 0; k < n; k++) {
    const z = a[k]!.filter(laKhong).length;
    if (z > max) [max, tot] = [z, { hang: k }];
  }
  for (let k = 0; k < n; k++) {
    const z = a.filter((h) => laKhong(h[k]!)).length;
    if (z > max) [max, tot] = [z, { cot: k }];
  }
  return tot;
}

/** Quy tắc Sarrus cho ma trận 3×3. */
export function sarrus(a: MaTran): { duong: PhanSo[]; am: PhanSo[]; tong: PhanSo } {
  const [m, n] = co(a);
  if (m !== 3 || n !== 3) throw new Error(`Quy tắc Sarrus chỉ dùng cho ma trận 3×3 (đang là ${m}×${n})`);
  const x = (i: number, j: number) => a[i]![j]!;
  const tich = (p: [number, number][]) => p.reduce((s, [i, j]) => nhan(s, x(i, j)), MOT);
  const duong = [0, 1, 2].map((k) => tich([[0, k], [1, (k + 1) % 3], [2, (k + 2) % 3]]));
  const amL = [0, 1, 2].map((k) => tich([[2, k], [1, (k + 1) % 3], [0, (k + 2) % 3]]));
  const tong = tru(duong.reduce(cong, KHONG), amL.reduce(cong, KHONG));
  return { duong, am: amL, tong };
}

export interface BuocDinhThuc {
  phep: PhepBienDoi;
  maTran: MaTran;
  /** dấu tích luỹ sau bước này: det(A) = dau · det(maTran) */
  dau: 1 | -1;
}

/**
 * Đưa về tam giác trên chỉ bằng đổi chỗ hàng (đổi dấu) và cộng bội hàng (không đổi định thức).
 * det(A) = dau · tích các phần tử chéo của tamGiac.
 */
export function dinhThucBangKhu(a: MaTran): {
  buoc: BuocDinhThuc[];
  tamGiac: MaTran;
  cheo: PhanSo[];
  dau: 1 | -1;
  giaTri: PhanSo;
} {
  const [m, n] = co(a);
  if (m !== n) throw new Error(`Định thức chỉ định nghĩa cho ma trận vuông (đang là ${m}×${n})`);
  const r = khuGauss(a);
  let dau: 1 | -1 = 1;
  const buoc = r.buoc.map((b) => {
    if (b.phep.loai === 'doi-cho') dau = dau === 1 ? -1 : 1;
    return { phep: b.phep, maTran: b.maTran, dau };
  });
  const tamGiac = r.ketQua;
  const cheo = tamGiac.map((h, i) => h[i]!);
  const tich = cheo.reduce(nhan, MOT);
  return { buoc, tamGiac, cheo, dau, giaTri: dau === 1 ? tich : am(tich) };
}

/** Diện tích có dấu của hình bình hành dựng trên u, v = det[u v]. */
export const dienTichCoDau = (u: [number, number], v: [number, number]) => u[0] * v[1] - u[1] * v[0] + 0;
