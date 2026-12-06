/** Logic cho minh hoạ chương Độ đo (Giải tích hàm biến thực). Tập con của {0, …, n−1} viết dạng bitmask. */

/** σ-đại số sinh bởi họ tập trên tập hữu hạn n phần tử: nguyên tử (lớp điểm cùng "chữ ký" thuộc/không thuộc) và mọi hợp của nguyên tử. */
export function sinhSigmaDaiSo(n: number, sinh: number[]): { nguyenTu: number[]; tap: number[] } {
  const theoChuKy = new Map<string, number>();
  for (let p = 0; p < n; p++) {
    const chuKy = sinh.map((s) => ((s >> p) & 1 ? '1' : '0')).join('');
    theoChuKy.set(chuKy, (theoChuKy.get(chuKy) ?? 0) | (1 << p));
  }
  const nguyenTu = [...theoChuKy.values()];
  const tap: number[] = [];
  for (let m = 0; m < 1 << nguyenTu.length; m++) {
    let u = 0;
    nguyenTu.forEach((a, i) => {
      if ((m >> i) & 1) u |= a;
    });
    tap.push(u);
  }
  return { nguyenTu, tap };
}

/** Các đoạn còn lại sau k bước dựng tập Cantor (bỏ một phần ba mở ở giữa mỗi đoạn). */
export function tapCantor(k: number): [number, number][] {
  let I: [number, number][] = [[0, 1]];
  for (let i = 0; i < k; i++) {
    I = I.flatMap(([a, b]): [number, number][] => {
      const h = (b - a) / 3;
      return [
        [a, a + h],
        [b - h, b],
      ];
    });
  }
  return I;
}

const ucln = (a: number, b: number): number => (b === 0 ? a : ucln(b, a % b));

/** N số hữu tỉ đầu tiên trong [0; 1], liệt kê theo mẫu số tăng dần, không trùng: 0, 1, 1/2, 1/3, 2/3, 1/4, 3/4, … */
export function lietKeHuuTi(N: number): number[] {
  const kq: number[] = [];
  for (let q = 1; kq.length < N; q++) {
    for (let p = 0; p <= q && kq.length < N; p++) {
      if (ucln(p, q) !== 1) continue;
      if (q > 1 && (p === 0 || p === q)) continue;
      kq.push(p / q);
    }
  }
  return kq;
}

/** Độ dài (độ đo Lebesgue) của hợp hữu hạn khoảng: sắp xếp rồi gộp các khoảng chồng nhau. */
export function doDaiHop(I: [number, number][]): number {
  const s = [...I].sort((x, y) => x[0] - y[0]);
  let tong = 0;
  let cur: [number, number] | null = null;
  for (const [a, b] of s) {
    if (!cur || a > cur[1]) {
      if (cur) tong += cur[1] - cur[0];
      cur = [a, b];
    } else cur[1] = Math.max(cur[1], b);
  }
  if (cur) tong += cur[1] - cur[0];
  return tong;
}
