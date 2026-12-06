/** Logic chuẩn p trên Rⁿ cho minh hoạ Giải tích hàm (viết trước mã). */
import { describe, expect, it } from "vitest";
import {
  chuanP,
  duongDonViP,
  laChuan,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/chuan";

describe("chuanP", () => {
  it("chuẩn 1, 2, ∞ của (3; −4)", () => {
    expect(chuanP([3, -4], 1)).toBeCloseTo(7);
    expect(chuanP([3, -4], 2)).toBeCloseTo(5);
    expect(chuanP([3, -4], Infinity)).toBeCloseTo(4);
  });
  it("chuẩn 3 của (1; 1; 1) bằng căn bậc ba của 3", () => {
    expect(chuanP([1, 1, 1], 3)).toBeCloseTo(Math.cbrt(3));
  });
  it("p rất lớn tiến tới chuẩn ∞, không tràn số", () => {
    expect(chuanP([300, -400], 200)).toBeCloseTo(400, 0);
    expect(Number.isFinite(chuanP([1e200, 1e200], 50))).toBe(true);
  });
  it("vectơ không có chuẩn 0 với mọi p", () => {
    expect(chuanP([0, 0], 1.5)).toBe(0);
  });
});

describe("duongDonViP", () => {
  it("mọi điểm trên đường đơn vị có chuẩn p bằng 1", () => {
    for (const p of [0.5, 1, 1.5, 2, 4, Infinity]) {
      const ds = duongDonViP(p, 64);
      expect(ds.length).toBe(64);
      for (const d of ds) expect(chuanP(d, p)).toBeCloseTo(1, 9);
    }
  });
  it("đi qua (1; 0) và (0; 1)", () => {
    const ds = duongDonViP(3, 8);
    expect(ds[0]![0]).toBeCloseTo(1);
    expect(ds[2]![1]).toBeCloseTo(1);
  });
});

describe("laChuan", () => {
  it("p ≥ 1 là chuẩn, p < 1 thì không", () => {
    expect(laChuan(1)).toBe(true);
    expect(laChuan(Infinity)).toBe(true);
    expect(laChuan(0.5)).toBe(false);
  });
});
