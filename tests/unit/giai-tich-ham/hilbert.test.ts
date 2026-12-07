/** Logic chiếu trực giao trong L² cho minh hoạ chương 3 (viết trước mã). */
import { describe, expect, it } from "vitest";
import {
  tichPhan,
  legendre,
  chieuLegendre,
  saiSoL2,
  heSoFourier,
  tongRiengFourier,
  HAM_MAU,
  HAM_DA_THUC,
  chuanL2,
  tongBessel,
} from "../../../src/components/tuong-tac/giai-tich-ham/lib/hilbert";

describe("tichPhan", () => {
  it("Simpson chính xác với đa thức bậc 3", () => {
    expect(tichPhan((x) => x ** 3 + x, 0, 2, 10)).toBeCloseTo(6, 10);
  });
});

describe("legendre", () => {
  it("P₂, P₃ đúng công thức", () => {
    expect(legendre(2, 0.3)).toBeCloseTo((3 * 0.09 - 1) / 2);
    expect(legendre(3, 0.5)).toBeCloseTo(-0.4375);
  });
});

describe("chieuLegendre", () => {
  it("|x| chiếu lên hằng số: 1/2, sai số bình phương 1/6", () => {
    const p = chieuLegendre(Math.abs, 0);
    expect(p(0.7)).toBeCloseTo(0.5, 6);
    expect(saiSoL2(Math.abs, p, -1, 1) ** 2).toBeCloseTo(1 / 6, 5);
  });
  it("|x| chiếu lên bậc ≤ 2: 3/16 + 15x²/16", () => {
    const p = chieuLegendre(Math.abs, 2);
    for (const x of [-0.8, 0, 0.4])
      expect(p(x)).toBeCloseTo(3 / 16 + (15 * x * x) / 16, 5);
  });
  it("đa thức bậc ≤ n được chiếu thành chính nó", () => {
    const f = (x: number) => 2 * x ** 3 - x + 1;
    const p = chieuLegendre(f, 3);
    expect(saiSoL2(f, p, -1, 1)).toBeLessThan(1e-6);
  });
});

describe("Fourier", () => {
  it("sóng vuông: b₁ = 4/π, b₂ = 0, b₃ = 4/(3π), aₖ = 0", () => {
    const h = heSoFourier(HAM_MAU.vuong.f, 3);
    expect(h.b[1]).toBeCloseTo(4 / Math.PI, 3);
    expect(h.b[2]).toBeCloseTo(0, 3);
    expect(h.b[3]).toBeCloseTo(4 / (3 * Math.PI), 3);
    expect(h.a[1]).toBeCloseTo(0, 3);
  });
  it("f(x) = x: bₖ = 2(−1)^(k+1)/k", () => {
    const h = heSoFourier((x) => x, 4);
    expect(h.b[1]).toBeCloseTo(2, 3);
    expect(h.b[2]).toBeCloseTo(-1, 3);
    expect(h.b[4]).toBeCloseTo(-0.5, 3);
  });
  it("sai số L² giảm khi N tăng", () => {
    const f = HAM_MAU.vuong.f;
    const e = [1, 5, 25].map((N) =>
      saiSoL2(f, tongRiengFourier(heSoFourier(f, N)), -Math.PI, Math.PI),
    );
    expect(e[0]).toBeGreaterThan(e[1]!);
    expect(e[1]).toBeGreaterThan(e[2]!);
  });
});

describe("hàm có bước nhảy tại 0 (tích phân không lấy giá trị tại điểm nhảy)", () => {
  it("sóng vuông: ‖f‖² = 2π đúng tới 1e-9", () => {
    expect(chuanL2(HAM_MAU.vuong.f, -Math.PI, Math.PI) ** 2).toBeCloseTo(
      2 * Math.PI,
      9,
    );
  });
  it("sóng vuông, N = 1: ‖f − S₁‖² = 2π − 16/π", () => {
    const f = HAM_MAU.vuong.f;
    const h = heSoFourier(f, 1);
    const S = tongRiengFourier(h);
    expect(saiSoL2(f, S, -Math.PI, Math.PI) ** 2).toBeCloseTo(
      2 * Math.PI - 16 / Math.PI,
      9,
    );
    expect(tongBessel(h)).toBeCloseTo(16 / Math.PI, 9);
  });
  it("bậc thang lên đa thức bậc ≤ 3: c₀ = 1/2, c₁ = 3/4, c₂ = 0, c₃ = −7/16", () => {
    const c = chieuLegendre(HAM_DA_THUC["bac-thang"]!.f, 3).heSo;
    expect(c[0]).toBeCloseTo(0.5, 9);
    expect(c[1]).toBeCloseTo(0.75, 9);
    expect(c[2]).toBeCloseTo(0, 9);
    expect(c[3]).toBeCloseTo(-7 / 16, 9);
  });
});
