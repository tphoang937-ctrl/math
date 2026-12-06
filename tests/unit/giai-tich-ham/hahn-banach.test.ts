/** Logic mở rộng Hahn–Banach trong R² (viết trước mã). */
import { describe, expect, it } from "vitest";
import {
  soMuLienHop,
  moRong,
  chuanMoRong,
  sToiUu,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/hahn-banach";

describe("soMuLienHop", () => {
  it("1 ↔ ∞, 2 ↔ 2, 3 ↔ 3/2", () => {
    expect(soMuLienHop(1)).toBe(Infinity);
    expect(soMuLienHop(Infinity)).toBe(1);
    expect(soMuLienHop(2)).toBeCloseTo(2);
    expect(soMuLienHop(3)).toBeCloseTo(1.5);
  });
});

describe("moRong", () => {
  it("mọi mở rộng đều bằng 1 tại vectơ đơn vị của M", () => {
    for (const p of [1, 2, Infinity]) {
      for (const s of [-1, 0, 0.7]) {
        const { w, u } = moRong(0.6, p, s);
        expect(w[0] * u[0] + w[1] * u[1]).toBeCloseTo(1);
      }
    }
  });
  it("chuẩn 2: mở rộng giữ chuẩn duy nhất tại s = 0", () => {
    expect(chuanMoRong(0.6, 2, 0)).toBeCloseTo(1);
    expect(chuanMoRong(0.6, 2, 0.5)).toBeGreaterThan(1.05);
    expect(sToiUu(0.6, 2)).toBeCloseTo(0, 4);
  });
  it("chuẩn 1, M là trục hoành: mọi s trong [−1, 1] đều giữ chuẩn (không duy nhất)", () => {
    expect(chuanMoRong(0, 1, 0.9)).toBeCloseTo(1);
    expect(chuanMoRong(0, 1, -0.4)).toBeCloseTo(1);
    expect(chuanMoRong(0, 1, 1.5)).toBeCloseTo(1.5);
  });
  it("luôn tìm được mở rộng có chuẩn bằng 1 (định lý Hahn–Banach)", () => {
    for (const p of [1, 2, Infinity]) {
      for (const a of [0, 0.3, 0.785, 1.2, 2.5]) {
        expect(chuanMoRong(a, p, sToiUu(a, p))).toBeCloseTo(1, 4);
      }
    }
  });
});
