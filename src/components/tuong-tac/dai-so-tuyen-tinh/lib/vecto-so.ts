/**
 * Vectơ số thực (dấu phẩy động) cho phần hình học của minh hoạ: tích vô hướng, Gram–Schmidt,
 * hình chiếu trực giao, phép chiếu 3D lên màn hình. Phần đại số chính xác dùng phan-so / khong-gian.
 */
export type VSo = number[];

const EPS = 1e-10;

export const tichVoHuong = (a: VSo, b: VSo) => a.reduce((s, x, i) => s + x * b[i]!, 0);
export const chuan = (a: VSo) => Math.sqrt(tichVoHuong(a, a));
export const nhanSo = (k: number, a: VSo) => a.map((x) => k * x);
export const congV = (a: VSo, b: VSo) => a.map((x, i) => x + b[i]!);
export const truV = (a: VSo, b: VSo) => a.map((x, i) => x - b[i]!);

export function tichCoHuong(a: VSo, b: VSo): VSo {
  return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!].map((x) => x + 0);
}

/** Trực chuẩn hoá theo thứ tự; vectơ nằm trong span các vectơ trước (phần còn lại ≈ 0) bị bỏ. */
export function gramSchmidt(he: VSo[]): VSo[] {
  const q: VSo[] = [];
  for (const v of he) {
    let w = [...v];
    for (const e of q) w = truV(w, nhanSo(tichVoHuong(w, e), e));
    const d = chuan(w);
    if (d > EPS * Math.max(1, chuan(v))) q.push(nhanSo(1 / d, w));
  }
  return q;
}

/** Hình chiếu trực giao của x lên span(hệ). */
export function chieuLenKhongGianCon(x: VSo, he: VSo[]): VSo {
  return gramSchmidt(he).reduce((p, e) => congV(p, nhanSo(tichVoHuong(x, e), e)), x.map(() => 0));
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
