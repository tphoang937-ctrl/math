// @vitest-environment jsdom
/** Test cho minh hoạ chương 5 (đạo hàm số, tích phân số), viết trước mã. */
import { describe, expect, it, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/preact";
import HinhThangSimpson, {
  MAU_NUT,
} from "../../../src/components/tuong-tac/giai-tich-so/HinhThangSimpson";
import { compileFn } from "../../../src/lib/expr";

afterEach(() => cleanup());
const q = (c: Element, k: string) =>
  c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;
const so = (s: string) => Number(s.replace("−", "-").replace(",", "."));

describe("HinhThangSimpson", () => {
  it("∫₀^π sin x, n = 4: hình thang 1,896119; Simpson 2,00456", () => {
    const a = render(
      <HinhThangSimpson preset="sin" n={4} quy_tac="hinh-thang" />,
    );
    expect(q(a.container, "gia-tri")).toBe("1,896119");
    cleanup();
    const b = render(<HinhThangSimpson preset="sin" n={4} quy_tac="simpson" />);
    expect(q(b.container, "gia-tri")).toBe("2,00456");
  });
  it("đồ thị sai số theo h: bậc ước lượng ≈ 2 (hình thang) và ≈ 4 (Simpson)", () => {
    const { container } = render(<HinhThangSimpson preset="sin" n={4} />);
    expect(so(q(container, "bac-hinh-thang"))).toBeCloseTo(2, 1);
    expect(so(q(container, "bac-simpson"))).toBeCloseTo(4, 1);
  });
  it("mỗi đoạn chia vẽ một hình thang", () => {
    const { container } = render(
      <HinhThangSimpson preset="sin" n={6} quy_tac="hinh-thang" />,
    );
    expect(container.querySelectorAll("[data-manh]")).toHaveLength(6);
  });
  it("gõ dở biểu thức thì giữ hình và kết quả của biểu thức hợp lệ gần nhất", () => {
    const { container } = render(
      <HinhThangSimpson preset="sin" n={4} quy_tac="hinh-thang" />,
    );
    const o = container.querySelector(
      'input[data-o="ham"]',
    ) as HTMLInputElement;
    fireEvent.input(o, { target: { value: "sin(" } });
    expect(q(container, "gia-tri")).toBe("1,896119");
    expect(container.querySelectorAll("[data-manh]")).toHaveLength(4);
    expect(
      container
        .querySelector("[data-manh]")!
        .closest(".tt-khung-cho")!
        .hasAttribute("data-dang-cho"),
    ).toBe(true);
    expect(container.querySelector(".tt-loi-diu")!.textContent).toMatch(
      /Đang chờ biểu thức hợp lệ.*kết thúc/,
    );
    expect(container.querySelector('[role="alert"]')).toBeNull();
    fireEvent.input(o, { target: { value: "1" } });
    expect(q(container, "gia-tri")).toBe("3,141593");
    expect(
      container.querySelectorAll(".tt-khung-cho[data-dang-cho]"),
    ).toHaveLength(0);
  });
  it("mọi nút ký hiệu chèn chuỗi mà bộ phân tích biểu thức chấp nhận", () => {
    const { container } = render(<HinhThangSimpson preset="sin" n={4} />);
    const nut = [
      ...container.querySelectorAll('[role="group"].tt-ban-phim button'),
    ] as HTMLButtonElement[];
    expect(nut.length).toBeGreaterThan(0);
    for (const b of nut) {
      const mau = MAU_NUT[b.dataset.chen!];
      expect(mau, `thiếu mẫu cho nút ${b.dataset.chen}`).toBeDefined();
      expect(Number.isFinite(compileFn(mau!)(0.5))).toBe(true);
    }
  });
});
