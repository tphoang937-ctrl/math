// @vitest-environment jsdom
/** Test minh hoạ MoRongHahnBanach (viết trước mã). */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import MoRongHahnBanach from "../../../src/components/tuong-tac/giai-tich-ham/MoRongHahnBanach";

afterEach(() => cleanup());
const readout = (c: Element) =>
  c.querySelector(".tt-readout")?.textContent ?? "";

describe("MoRongHahnBanach", () => {
  it("mở rộng lệch thì chuẩn lớn hơn 1; bấm nút thì về mở rộng giữ chuẩn", () => {
    const { container } = render(<MoRongHahnBanach p="2" goc={30} s={1} />);
    expect(readout(container)).toMatch(/‖F‖ = 1,414/);
    expect(readout(container)).toMatch(/lớn hơn ‖f‖/);
    fireEvent.click(screen.getByRole("button", { name: /giữ chuẩn/i }));
    expect(readout(container)).toMatch(/‖F‖ = 1\b/);
    expect(readout(container)).toMatch(/giữ nguyên chuẩn/);
  });
  it("đổi chuẩn qua hộp chọn", () => {
    const { container } = render(<MoRongHahnBanach p="2" goc={0} s={0.5} />);
    fireEvent.change(screen.getByRole("combobox", { name: /chuẩn/i }), {
      target: { value: "1" },
    });
    expect(readout(container)).toMatch(/‖F‖ = 1\b/);
  });
  it("hình thoi, M nghiêng 45°: đường F = 1 trùng một cạnh, không chỉ chạm tại u", () => {
    const { container } = render(<MoRongHahnBanach p="1" goc={45} s={0} />);
    expect(readout(container)).toMatch(/‖F‖ = 1\b/);
    expect(readout(container)).toMatch(/dọc cả một cạnh/);
    expect(readout(container)).not.toMatch(/chỉ tựa vào hình cầu đơn vị tại u/);
  });
  it("hình thoi, u ở đỉnh, s ở giữa khoảng: chỉ chạm tại u", () => {
    const { container } = render(<MoRongHahnBanach p="1" goc={0} s={0.5} />);
    expect(readout(container)).toMatch(/chỉ chạm hình cầu đơn vị tại u/);
  });
  it("hình thoi, u ở đỉnh, s ở mép khoảng (s = 1): trùng cạnh", () => {
    const { container } = render(<MoRongHahnBanach p="1" goc={0} s={1} />);
    expect(readout(container)).toMatch(/‖F‖ = 1\b/);
    expect(readout(container)).toMatch(/dọc cả một cạnh/);
  });
});
