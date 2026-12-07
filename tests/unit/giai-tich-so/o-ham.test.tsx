// @vitest-environment jsdom
/** Ô nhập hàm f(x) dùng chung cho các minh hoạ chương 5 (đạo hàm số, tích phân số): viết trước mã. */
import { describe, expect, it, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/preact";
import {
  docHam,
  NUT_HAM,
  MAU_NUT_HAM,
  useOHam,
  OHamSo,
} from "../../../src/components/tuong-tac/giai-tich-so/OHam";
import { compileFn } from "../../../src/lib/expr";

afterEach(() => cleanup());

describe("docHam", () => {
  it("biểu thức hợp lệ trả về hàm", () => {
    const r = docHam("sin(x)", 0, 1);
    expect("f" in r && r.f(0.5)).toBeCloseTo(Math.sin(0.5), 12);
  });
  it("gõ dở: báo lý do của bộ phân tích", () => {
    const r = docHam("sin(", 0, 1);
    expect("loi" in r && r.loi).toMatch(/kết thúc/);
  });
  it("hàm vô hạn trên lưới thử của [a; b]: báo không xác định", () => {
    const r = docHam("1/(x-0.5)", 0, 1);
    expect("loi" in r && r.loi).toMatch(/không xác định/);
  });
});

describe("hàng nút ký hiệu", () => {
  it("mỗi nút có biểu thức mẫu và mẫu qua được bộ phân tích", () => {
    expect(NUT_HAM.length).toBeGreaterThan(0);
    for (const n of NUT_HAM) {
      const mau = MAU_NUT_HAM[n.chen];
      expect(mau, `thiếu mẫu cho nút ${n.chen}`).toBeDefined();
      expect(Number.isFinite(compileFn(mau!)(0.5))).toBe(true);
    }
  });
});

function Thu() {
  const o = useOHam("x^2", 0, 1);
  return (
    <div>
      <OHamSo o={o} />
      <span data-gt>{o.f ? o.f(0.5) : "rong"}</span>
      <span data-cho>{o.dangCho ? "cho" : "xong"}</span>
      <span data-loi>{o.loi ?? ""}</span>
    </div>
  );
}

describe("useOHam + OHamSo", () => {
  it("gõ dở giữ hàm hợp lệ gần nhất, báo đang chờ; hợp lệ lại thì cập nhật", () => {
    const { container } = render(<Thu />);
    const t = (s: string) =>
      container.querySelector(`[data-${s}]`)!.textContent;
    expect(t("gt")).toBe("0.25");
    const o = container.querySelector(
      'input[data-o="ham"]',
    ) as HTMLInputElement;
    fireEvent.input(o, { target: { value: "x^" } });
    expect(t("gt")).toBe("0.25");
    expect(t("cho")).toBe("cho");
    expect(t("loi")).toMatch(/kết thúc/);
    fireEvent.input(o, { target: { value: "x^3" } });
    expect(t("gt")).toBe("0.125");
    expect(t("cho")).toBe("xong");
  });
  it("có hàng nút ký hiệu gắn với ô nhập", () => {
    const { container } = render(<Thu />);
    expect(
      container.querySelectorAll('[role="group"].tt-ban-phim button').length,
    ).toBe(NUT_HAM.length);
  });
});
