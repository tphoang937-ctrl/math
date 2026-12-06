/** Logic dãy hàm dốc fₙ cho minh hoạ bài Không gian Banach (viết trước mã). */
import { describe, expect, it } from "vitest";
import {
  hamDoc,
  kc1,
  kcSup,
  kc1Buoc,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/day-cauchy";

const tichPhanSo = (f: (t: number) => number, n = 20000) => {
  let s = 0;
  for (let i = 0; i < n; i++) s += f((i + 0.5) / n);
  return s / n;
};

describe("hàm dốc fₙ", () => {
  it("bằng 0 bên trái, 1 bên phải, 1/2 tại giữa", () => {
    const f = hamDoc(4);
    expect(f(0.3)).toBe(0);
    expect(f(0.5)).toBeCloseTo(0.5);
    expect(f(0.7)).toBe(1);
  });
  it("khoảng cách tích phân khớp tích phân số", () => {
    for (const [n, m] of [
      [2, 4],
      [3, 10],
      [5, 5],
      [7, 2],
    ] as const) {
      const so = tichPhanSo((t) => Math.abs(hamDoc(n)(t) - hamDoc(m)(t)));
      expect(kc1(n, m)).toBeCloseTo(so, 5);
    }
    expect(kc1(2, 4)).toBeCloseTo(1 / 16);
  });
  it("khoảng cách sup khớp max số và không tiến về 0", () => {
    expect(kcSup(2, 4)).toBeCloseTo(0.25);
    let mx = 0;
    for (let i = 0; i <= 100000; i++)
      mx = Math.max(
        mx,
        Math.abs(hamDoc(3)(i / 100000) - hamDoc(10)(i / 100000)),
      );
    expect(kcSup(3, 10)).toBeCloseTo(mx, 4);
    expect(kcSup(10, 1000)).toBeGreaterThan(0.49);
  });
  it("khoảng cách tới hàm bậc thang là 1/(4n)", () => {
    expect(kc1Buoc(5)).toBeCloseTo(0.05);
  });
});
