/**
 * Vectơ số thực (dấu phẩy động) cho phần hình học của minh hoạ: tích vô hướng, Gram–Schmidt,
 * hình chiếu trực giao, phép chiếu 3D lên màn hình. Phần đại số chính xác dùng phan-so / khong-gian.
 */
import { chieuLenKhongGian, chuan as chuanEuclid, gramSchmidt as gramSchmidtEuclid, tichVoHuong as tichVoHuongEuclid } from './euclid';

export type VSo = number[];

/**
 * Tích vô hướng, chuẩn và Gram–Schmidt lấy chung từ euclid.ts (một bản duy nhất, cùng ngưỡng
 * coi là phụ thuộc), để phần hình học và phần tính toán của chương Không gian Euclid luôn khớp nhau.
 */
export const tichVoHuong = (a: VSo, b: VSo) => tichVoHuongEuclid(a, b);
export const chuan = (a: VSo) => chuanEuclid(a);
export const nhanSo = (k: number, a: VSo) => a.map((x) => k * x);
export const congV = (a: VSo, b: VSo) => a.map((x, i) => x + b[i]!);
export const truV = (a: VSo, b: VSo) => a.map((x, i) => x - b[i]!);

export function tichCoHuong(a: VSo, b: VSo): VSo {
  return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!].map((x) => x + 0);
}

/** Trực chuẩn hoá theo thứ tự; vectơ nằm trong span các vectơ trước (phần còn lại ≈ 0) bị bỏ. */
export function gramSchmidt(he: VSo[]): VSo[] {
  return gramSchmidtEuclid(he).trucChuan;
}

/** Hình chiếu trực giao của x lên span(hệ). */
export function chieuLenKhongGianCon(x: VSo, he: VSo[]): VSo {
  return chieuLenKhongGian(he, x).hinhChieu;
}

/**
 * Phép chiếu trực giao ℝ³ → màn hình, trục z hướng lên.
 * quay: góc xoay quanh trục z; nghieng: góc nhìn từ trên xuống (0 = nhìn ngang, π/2 = nhìn từ trên).
 * Trả [ngang, dọc, sâu]; "sâu" càng lớn thì càng xa người nhìn.
 */
export function chieu3D(quay: number, nghieng: number) {
  const cq = Math.cos(quay);
  const sq = Math.sin(quay);
  const cn = Math.cos(nghieng);
  const sn = Math.sin(nghieng);
  return ([x, y, z]: VSo): [number, number, number] => {
    const a = cq * x! - sq * y!;
    const b = sq * x! + cq * y!;
    return [a, z! * cn + b * sn, b * cn - z! * sn];
  };
}
