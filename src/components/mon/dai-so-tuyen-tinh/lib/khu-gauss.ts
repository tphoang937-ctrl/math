/**
 * Khử Gauss / Gauss–Jordan từng bước với phân số chính xác.
 * Ghi lại từng phép biến đổi sơ cấp hàng để minh hoạ phát lại được.
 */
import { cong, nhan, chia, am, laKhong, laMot, bang, nghichDao, toTex, KHONG, MOT, ps, type PhanSo } from './phan-so';
import type { MaTran } from './ma-tran';

/** i, j đánh số từ 0. 'cong': hàng i ← hàng i + k · hàng j. */
export type PhepBienDoi =
  | { loai: 'doi-cho'; i: number; j: number }
  | { loai: 'nhan'; i: number; k: PhanSo }
  | { loai: 'cong'; i: number; j: number; k: PhanSo };

export interface BuocKhu {
  phep: PhepBienDoi;
  maTran: MaTran;
  /** giai đoạn: khử xuôi (tạo bậc thang) hay khử ngược (rút gọn) */
  giaiDoan: 'xuoi' | 'nguoc';
}

export interface KetQuaKhu {
  buoc: BuocKhu[];
  ketQua: MaTran;
  /** chỉ số các cột có phần tử trụ */
  cotTruc: number[];
}

export function apDung(a: MaTran, p: PhepBienDoi): MaTran {
  const b = a.map((h) => [...h]);
  switch (p.loai) {
    case 'doi-cho':
      [b[p.i], b[p.j]] = [b[p.j]!, b[p.i]!];
      return b;
    case 'nhan':
      if (laKhong(p.k)) throw new Error('Chỉ được nhân một hàng với số khác 0');
      b[p.i] = b[p.i]!.map((x) => nhan(p.k, x));
      return b;
    case 'cong':
      if (p.i === p.j) throw new Error('Phép cộng bội phải dùng hai hàng khác nhau');
      b[p.i] = b[p.i]!.map((x, c) => cong(x, nhan(p.k, a[p.j]![c]!)));
      return b;
  }
}

const h = (i: number) => `h_${i + 1}`;

/** Mô tả LaTeX, ví dụ "h_2 \to h_2 - 3h_1". */
export function moTaPhep(p: PhepBienDoi): string {
  switch (p.loai) {
    case 'doi-cho':
      return `${h(p.i)} \\leftrightarrow ${h(p.j)}`;
    case 'nhan':
      return `${h(p.i)} \\to ${heSo(p.k)}${h(p.i)}`;
    case 'cong': {
      const neg = p.k.t < 0n;
      const k = neg ? am(p.k) : p.k;
      return `${h(p.i)} \\to ${h(p.i)} ${neg ? '-' : '+'} ${heSo(k)}${h(p.j)}`;
    }
  }
}

function heSo(k: PhanSo): string {
  if (laMot(k)) return '';
  if (bang(k, ps(-1))) return '-';
  return toTex(k);
}

const laPm1 = (x: PhanSo) => x.m === 1n && (x.t === 1n || x.t === -1n);

/**
 * Khử Gauss. Mặc định dừng ở dạng bậc thang; rutGon: tiếp tục tới bậc thang rút gọn.
 * soCotTruc: chỉ tìm phần tử trụ trong ngần ấy cột đầu (ví dụ n cột đầu của [A | I]).
 * Chọn trụ như làm tay: trong cột, ưu tiên phần tử ±1, nếu không thì phần tử khác 0 đầu tiên.
 */
export function khuGauss(a: MaTran, opt: { rutGon?: boolean; soCotTruc?: number } = {}): KetQuaKhu {
  const m = a.length;
  const n = a[0]?.length ?? 0;
  const gioiHan = Math.min(n, opt.soCotTruc ?? n);
  let M = a.map((r) => [...r]);
  const buoc: BuocKhu[] = [];
  const lam = (phep: PhepBienDoi, giaiDoan: BuocKhu['giaiDoan']) => {
    M = apDung(M, phep);
    buoc.push({ phep, maTran: M, giaiDoan });
  };
  const cotTruc: number[] = [];
  let r = 0;
  for (let c = 0; c < gioiHan && r < m; c++) {
    let p = -1;
    for (let i = r; i < m; i++) {
      if (laKhong(M[i]![c]!)) continue;
      if (p < 0) p = i;
      if (laPm1(M[i]![c]!)) {
        p = i;
        break;
      }
    }
    if (p < 0) continue;
    if (p !== r) lam({ loai: 'doi-cho', i: r, j: p }, 'xuoi');
    for (let i = r + 1; i < m; i++) {
      if (laKhong(M[i]![c]!)) continue;
      lam({ loai: 'cong', i, j: r, k: am(chia(M[i]![c]!, M[r]![c]!)) }, 'xuoi');
    }
    cotTruc.push(c);
    r++;
  }
  if (opt.rutGon) {
    for (let t = cotTruc.length - 1; t >= 0; t--) {
      const c = cotTruc[t]!;
      if (!laMot(M[t]![c]!)) lam({ loai: 'nhan', i: t, k: nghichDao(M[t]![c]!) }, 'nguoc');
      for (let i = t - 1; i >= 0; i--) {
        if (laKhong(M[i]![c]!)) continue;
        lam({ loai: 'cong', i, j: t, k: am(M[i]![c]!) }, 'nguoc');
      }
    }
  }
  return { buoc, ketQua: M, cotTruc };
}

/** Vị trí phần tử khác 0 đầu tiên của mỗi hàng (−1 nếu hàng không). */
const viTriDau = (a: MaTran) => a.map((r) => r.findIndex((x) => !laKhong(x)));

export function laBacThang(a: MaTran): boolean {
  const d = viTriDau(a);
  let truoc = -1;
  let daCoHangKhong = false;
  for (const v of d) {
    if (v < 0) {
      daCoHangKhong = true;
      continue;
    }
    if (daCoHangKhong || v <= truoc) return false;
    truoc = v;
  }
  return true;
}

export function laBacThangRutGon(a: MaTran): boolean {
  if (!laBacThang(a)) return false;
  const d = viTriDau(a);
  return d.every((c, i) => c < 0 || (laMot(a[i]![c]!) && a.every((r, k) => k === i || laKhong(r[c]!))));
}

export type PhanLoai =
  | { loai: 'vo-nghiem'; hangA: number; hangBoSung: number }
  | { loai: 'duy-nhat'; hangA: number; hangBoSung: number; x: PhanSo[] }
  | { loai: 'vo-so'; hangA: number; hangBoSung: number; anTuDo: number[]; nghiemRieng: PhanSo[]; coSo: PhanSo[][] };

/** Phân loại nghiệm của hệ có ma trận bổ sung [A | b] (cột cuối là vế phải). */
export function phanLoaiNghiem(boSung: MaTran): PhanLoai {
  const n = (boSung[0]?.length ?? 1) - 1;
  const { ketQua: R, cotTruc } = khuGauss(boSung, { rutGon: true });
  const hangBoSung = cotTruc.length;
  const truc = cotTruc.filter((c) => c < n);
  const hangA = truc.length;
  if (hangA < hangBoSung) return { loai: 'vo-nghiem', hangA, hangBoSung };
  const anTuDo = Array.from({ length: n }, (_, j) => j).filter((j) => !truc.includes(j));
  const nghiemRieng: PhanSo[] = Array.from({ length: n }, () => KHONG);
  truc.forEach((c, i) => (nghiemRieng[c] = R[i]![n]!));
  if (anTuDo.length === 0) return { loai: 'duy-nhat', hangA, hangBoSung, x: nghiemRieng };
  const coSo = anTuDo.map((f) => {
    const v: PhanSo[] = Array.from({ length: n }, () => KHONG);
    v[f] = MOT;
    truc.forEach((c, i) => (v[c] = am(R[i]![f]!)));
    return v;
  });
  return { loai: 'vo-so', hangA, hangBoSung, anTuDo, nghiemRieng, coSo };
}
