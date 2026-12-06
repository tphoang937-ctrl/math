/**
 * Một số quan hệ thứ tự hay gặp, trên số nguyên dương hoặc cặp số nguyên (chương Quan hệ):
 * chia hết; tích (a ≤ c và b ≤ d); (a ≤ c và b | d); từ điển. Phân tích một tập con hữu hạn A:
 * phần tử lớn nhất, nhỏ nhất, tối đại, tối tiểu (trong A) và sup, inf trong TẬP NỀN (có thể nằm ngoài A).
 * Có test: tests/unit/cau-truc-roi-rac/thu-tu-cap.test.ts.
 */
import { phuTrum } from "../../co-so-toan/lib/quan-he";

export type PhanTu = number[];
export type KieuPhanTu = "so" | "cap";

const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

export interface ThuTu {
  id: "chia-het" | "tich" | "le-chia" | "tu-dien";
  kieu: KieuPhanTu;
  /** mô tả quan hệ và tập nền, dạng TeX */
  tex: string;
  nen: string;
  le: (x: PhanTu, y: PhanTu) => boolean;
  /** sup, inf của một tập hữu hạn khác rỗng trong tập nền */
  sup: (A: PhanTu[]) => PhanTu;
  inf: (A: PhanTu[]) => PhanTu;
  /** giải thích cách tính sup, inf */
  cachTinh: string;
}

const max = (xs: number[]) => Math.max(...xs);
const min = (xs: number[]) => Math.min(...xs);
const tuDienLe = (x: PhanTu, y: PhanTu) =>
  x[0]! < y[0]! || (x[0] === y[0] && x[1]! <= y[1]!);

export const THU_TU: ThuTu[] = [
  {
    id: "chia-het",
    kieu: "so",
    tex: "a \\preceq b \\iff a \\mid b",
    nen: "ℕ* (số nguyên dương)",
    le: (x, y) => y[0]! % x[0]! === 0,
    sup: (A) => [A.map((x) => x[0]!).reduce(lcm)],
    inf: (A) => [A.map((x) => x[0]!).reduce(gcd)],
    cachTinh: "sup = bội chung nhỏ nhất, inf = ước chung lớn nhất",
  },
  {
    id: "tich",
    kieu: "cap",
    tex: "(a, b) \\preceq (c, d) \\iff a \\le c \\land b \\le d",
    nen: "ℤ × ℤ",
    le: (x, y) => x[0]! <= y[0]! && x[1]! <= y[1]!,
    sup: (A) => [max(A.map((x) => x[0]!)), max(A.map((x) => x[1]!))],
    inf: (A) => [min(A.map((x) => x[0]!)), min(A.map((x) => x[1]!))],
    cachTinh:
      "sup = (max thành phần đầu, max thành phần sau), inf = (min, min)",
  },
  {
    id: "le-chia",
    kieu: "cap",
    tex: "(a, b) \\preceq (c, d) \\iff a \\le c \\land b \\mid d",
    nen: "ℕ* × ℕ*",
    le: (x, y) => x[0]! <= y[0]! && y[1]! % x[1]! === 0,
    sup: (A) => [max(A.map((x) => x[0]!)), A.map((x) => x[1]!).reduce(lcm)],
    inf: (A) => [min(A.map((x) => x[0]!)), A.map((x) => x[1]!).reduce(gcd)],
    cachTinh:
      "sup = (max thành phần đầu, BCNN thành phần sau), inf = (min, ƯCLN)",
  },
  {
    id: "tu-dien",
    kieu: "cap",
    tex: "(a, b) \\preceq (c, d) \\iff a < c \\lor (a = c \\land b \\le d)",
    nen: "ℤ × ℤ",
    le: tuDienLe,
    sup: (A) => A.reduce((m, x) => (tuDienLe(m, x) ? x : m)),
    inf: (A) => A.reduce((m, x) => (tuDienLe(x, m) ? x : m)),
    cachTinh:
      "thứ tự toàn phần: sup = phần tử lớn nhất, inf = phần tử nhỏ nhất của A",
  },
];

const timThuTu = (id: string) => THU_TU.find((t) => t.id === id) ?? THU_TU[0]!;

/** Đọc "4, 6, 8" hoặc "(1, 2), (3, 4)". */
export function docPhanTu(
  src: string,
  kieu: KieuPhanTu,
  /** id quan hệ thứ tự (THU_TU): "le-chia" xét trên ℕ* × ℕ* nên đòi a, b nguyên dương */
  id?: string,
): { ds?: PhanTu[]; loi?: string } {
  let ds: PhanTu[];
  if (kieu === "so") {
    const parts = src.split(/[\s,;]+/).filter(Boolean);
    if (!parts.length) return { loi: "Chưa có phần tử nào." };
    if (!parts.every((p) => /^\d+$/.test(p) && Number(p) > 0))
      return {
        loi: "Mỗi phần tử phải là số nguyên dương, cách nhau bằng dấu phẩy.",
      };
    ds = parts.map((p) => [Number(p)]);
  } else {
    const bo = src
      .replace(/\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g, "")
      .replace(/[\s,;]/g, "");
    if (bo)
      return { loi: "Viết mỗi phần tử dạng (a, b) với a, b là số nguyên." };
    ds = [...src.matchAll(/\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    if (!ds.length) return { loi: "Chưa có phần tử nào." };
    if (id === "le-chia" && ds.some((x) => x.some((v) => v <= 0)))
      return { loi: "Với quan hệ này (trên ℕ* × ℕ*), a, b phải là số nguyên dương." };
  }
  const khoa = ds.map((x) => x.join(","));
  const trung = khoa.find((k, i) => khoa.indexOf(k) !== i);
  if (trung)
    return {
      loi: `Phần tử ${kieu === "so" ? trung : `(${trung.replace(",", ", ")})`} bị trùng.`,
    };
  return { ds };
}

export const tenPhanTu = (x: PhanTu) =>
  x.length === 1 ? String(x[0]) : `(${x.join(", ")})`;

/** Cạnh biểu đồ Hasse của A (chỉ số trong A). */
export function hasse(id: string, A: PhanTu[]): [number, number][] {
  const t = timThuTu(id);
  return phuTrum({ nhan: A.map(tenPhanTu), le: (i, j) => t.le(A[i]!, A[j]!) });
}

export function phanTichThuTu(id: string, A: PhanTu[]) {
  const t = timThuTu(id);
  const I = [...A.keys()];
  const le = (i: number, j: number) => t.le(A[i]!, A[j]!);
  const nho = (i: number, j: number) => i !== j && le(i, j);
  const khongSoSanh = I.flatMap((i) =>
    I.filter((j) => i < j && !le(i, j) && !le(j, i)).map(
      (j) => [i, j] as [number, number],
    ),
  );
  return {
    lonNhat: I.find((i) => I.every((j) => le(j, i))),
    nhoNhat: I.find((i) => I.every((j) => le(i, j))),
    toiDai: I.filter((i) => !I.some((j) => nho(i, j))),
    toiTieu: I.filter((i) => !I.some((j) => nho(j, i))),
    sup: t.sup(A),
    inf: t.inf(A),
    toanPhan: khongSoSanh.length === 0,
    khongSoSanh,
  };
}
