/**
 * Không gian vectơ Kⁿ: tổ hợp tuyến tính, độc lập tuyến tính, cơ sở, toạ độ, không gian nghiệm.
 * Vectơ là mảng phân số; một hệ vectơ là mảng các vectơ (mỗi vectơ một hàng).
 */
import { am, cong, laKhong, laMot, nhan, ps, toTex, KHONG, type PhanSo } from './phan-so';
import { chuyenVi, type MaTran } from './ma-tran';
import { khuGauss, phanLoaiNghiem } from './khu-gauss';

export type VecTo = PhanSo[];

/** c₁v₁ + c₂v₂ + … + cₖvₖ */
export function toHop(he: VecTo[], c: PhanSo[]): VecTo {
  const n = he[0]?.length ?? 0;
  return Array.from({ length: n }, (_, j) => he.reduce((s, v, i) => cong(s, nhan(c[i]!, v[j]!)), KHONG));
}

/** Ma trận có các vectơ của hệ làm cột. */
const maTranCot = (he: VecTo[]): MaTran => chuyenVi(he);

export type BieuDien = { thuoc: false } | { thuoc: true; heSo: PhanSo[]; duyNhat: boolean };

/** Tìm c sao cho c₁v₁ + … + cₖvₖ = b (giải hệ có ma trận bổ sung [v₁ … vₖ | b]). */
export function bieuDienTuyenTinh(he: VecTo[], b: VecTo): BieuDien {
  const boSung = maTranCot(he).map((h, i) => [...h, b[i]!]);
  const k = phanLoaiNghiem(boSung);
  if (k.loai === 'vo-nghiem') return { thuoc: false };
  if (k.loai === 'duy-nhat') return { thuoc: true, heSo: k.x, duyNhat: true };
  return { thuoc: true, heSo: k.nghiemRieng, duyNhat: false };
}

/** Hạng của hệ vectơ = hạng ma trận lập từ chúng. */
export const hangHe = (he: VecTo[]) => khuGauss(maTranCot(he)).cotTruc.length;

export const laDocLap = (he: VecTo[]) => hangHe(he) === he.length;

/** Một bộ hệ số không đồng thời bằng 0 với c₁v₁ + … + cₖvₖ = 0; null nếu hệ độc lập. */
export function quanHePhuThuoc(he: VecTo[]): PhanSo[] | null {
  const cs = coSoKhongGianNghiem(maTranCot(he));
  return cs[0] ?? null;
}

/** Cơ sở của span(hệ) chọn từ chính hệ: các vectơ ứng với cột trụ khi xếp hệ thành cột. */
export function coSoTuHe(he: VecTo[]): { chiSo: number[]; soChieu: number } {
  const { cotTruc } = khuGauss(maTranCot(he));
  return { chiSo: cotTruc, soChieu: cotTruc.length };
}

/** Toạ độ của x theo cơ sở (hệ n vectơ độc lập trong Kⁿ). */
export function toaDoTheoCoSo(coSo: VecTo[], x: VecTo): PhanSo[] {
  if (coSo.length !== x.length || !laDocLap(coSo)) throw new Error('Hệ đã cho không phải cơ sở của không gian');
  const r = bieuDienTuyenTinh(coSo, x);
  if (!r.thuoc) throw new Error('Hệ đã cho không phải cơ sở của không gian');
  return r.heSo;
}

/** Cơ sở của không gian nghiệm {x : Ax = 0}; rỗng nếu chỉ có nghiệm tầm thường. */
export function coSoKhongGianNghiem(A: MaTran): VecTo[] {
  const k = phanLoaiNghiem(A.map((h) => [...h, KHONG]));
  return k.loai === 'vo-so' ? k.coSo : [];
}

/** c₁·ten₁ + c₂·ten₂ + … dạng LaTeX: bỏ hệ số 0, không ghi hệ số ±1. */
export function toHopTex(heSo: PhanSo[], ten: string[]): string {
  let s = '';
  heSo.forEach((c, i) => {
    if (laKhong(c)) return;
    const duong = c.t > 0n;
    const tri = duong ? c : am(c);
    const hs = laMot(tri) ? '' : toTex(tri);
    s += s === '' ? `${duong ? '' : '-'}${hs}${ten[i]}` : ` ${duong ? '+' : '-'} ${hs}${ten[i]}`;
  });
  return s || '0';
}

/** Bội số nguyên nhỏ nhất (cùng hướng) của một bộ hệ số hữu tỉ: (−1/2, −1/2, 1) → (−1, −1, 2). */
export function heSoNguyen(c: PhanSo[]): PhanSo[] {
  const ucln = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : ucln(b, a % b));
  const bcnn = c.reduce((l, x) => (l / ucln(l, x.m)) * x.m, 1n);
  const nguyen = c.map((x) => (x.t * bcnn) / x.m);
  const g = nguyen.reduce((a, x) => ucln(a, x), 0n) || 1n;
  return nguyen.map((x) => ps(x / g));
}
