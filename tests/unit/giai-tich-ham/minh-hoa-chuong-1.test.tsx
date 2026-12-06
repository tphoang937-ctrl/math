// @vitest-environment jsdom
/** Test cho minh hoạ chương 1 Giải tích hàm (viết trước mã). */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import HinhCauChuanP from "../../../src/components/tuong-tac/giai-tich-ham/HinhCauChuanP";

afterEach(() => cleanup());
const readout = (c: Element) =>
  c.querySelector(".tt-readout")?.textContent ?? "";

describe("HinhCauChuanP", () => {
  it("đọc ba chuẩn 1, 2, ∞ của điểm P", () => {
    const { container } = render(<HinhCauChuanP p={2} diem={[0.6, -0.8]} />);
    const t = readout(container);
    expect(t).toMatch(/‖P‖₁ = 1,4/);
    expect(t).toMatch(/‖P‖₂ = 1\b/);
    expect(t).toMatch(/‖P‖∞ = 0,8/);
  });
  it("báo P nằm trong, trên hay ngoài hình cầu đơn vị theo chuẩn p đang chọn", () => {
    const { container } = render(<HinhCauChuanP p={1} diem={[0.5, 0.5]} />);
    expect(readout(container)).toMatch(/nằm trên mặt cầu đơn vị/);
    fireEvent.input(screen.getByRole("slider", { name: /số mũ p/i }), {
      target: { value: "2" },
    });
    expect(readout(container)).toMatch(/nằm trong hình cầu đơn vị/);
  });
  it("p < 1: cảnh báo không phải chuẩn vì hình cầu không lồi", () => {
    const { container } = render(<HinhCauChuanP p={0.5} diem={[1, 0]} />);
    expect(readout(container)).toMatch(/không phải chuẩn/);
  });
  it("bật p = ∞ thì hình cầu là hình vuông", () => {
    const { container } = render(<HinhCauChuanP p={2} diem={[1, 1]} />);
    fireEvent.click(screen.getByLabelText(/p = ∞/));
    expect(readout(container)).toMatch(/nằm trên mặt cầu đơn vị/);
    expect(screen.getByRole("img", { name: /p = ∞/ })).toBeTruthy();
  });
});
