// @vitest-environment jsdom
/** Test minh hoạ DayCauchyTichPhan (viết trước mã). */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import DayCauchyTichPhan from "../../../src/components/tuong-tac/giai-tich-ham/DayCauchyTichPhan";

afterEach(() => cleanup());
const readout = (c: Element) =>
  c.querySelector(".tt-readout")?.textContent ?? "";

describe("DayCauchyTichPhan", () => {
  it("đọc hai khoảng cách giữa fₙ và fₘ", () => {
    const { container } = render(<DayCauchyTichPhan n={2} m={4} />);
    expect(readout(container)).toMatch(/‖fₙ − fₘ‖₁ = 0,063/);
    expect(readout(container)).toMatch(/‖fₙ − fₘ‖∞ = 0,25/);
  });
  it("kéo m lên lớn: khoảng cách sup tiến về 1/2, không về 0", () => {
    const { container } = render(<DayCauchyTichPhan n={20} m={20} />);
    fireEvent.input(screen.getByRole("slider", { name: /^m/ }), {
      target: { value: "200" },
    });
    expect(readout(container)).toMatch(/‖fₙ − fₘ‖∞ = 0,45/);
  });
  it("bật hàm giới hạn thì vẽ hàm bậc thang và ghi nó không liên tục", () => {
    const { container } = render(<DayCauchyTichPhan n={5} m={10} />);
    fireEvent.click(screen.getByLabelText(/hàm bậc thang/));
    expect(readout(container)).toMatch(/không liên tục/);
  });
});
