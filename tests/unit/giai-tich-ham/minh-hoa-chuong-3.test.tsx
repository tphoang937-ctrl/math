// @vitest-environment jsdom
/** Test minh hoạ chương 3 Giải tích hàm (viết trước mã). */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import ChieuDaThuc from "../../../src/components/tuong-tac/giai-tich-ham/ChieuDaThuc";
import TongRiengFourier from "../../../src/components/tuong-tac/giai-tich-ham/TongRiengFourier";

afterEach(() => cleanup());
const readout = (c: Element) =>
  c.querySelector(".tt-readout")?.textContent ?? "";

describe("ChieuDaThuc", () => {
  it("|x| chiếu lên hằng số: sai số √(1/6) và Pythagore", () => {
    const { container } = render(<ChieuDaThuc ham="tri-tuyet-doi" n={0} />);
    expect(readout(container)).toMatch(/‖f − p‖ = 0,408/);
    expect(readout(container)).toMatch(/‖f‖² = 0,667/);
  });
  it("tăng bậc làm sai số giảm", () => {
    const { container } = render(<ChieuDaThuc ham="tri-tuyet-doi" n={0} />);
    fireEvent.input(screen.getByRole("slider", { name: /bậc/i }), {
      target: { value: "2" },
    });
    expect(readout(container)).not.toMatch(/‖f − p‖ = 0,408/);
  });
});

describe("TongRiengFourier", () => {
  it("sóng vuông N = 1: b₁ = 1,273; Bessel không vượt ‖f‖²", () => {
    const { container } = render(<TongRiengFourier ham="vuong" N={1} />);
    expect(readout(container)).toMatch(/b₁ = 1,273/);
    expect(readout(container)).toMatch(/Bessel/);
  });
  it("đổi hàm qua hộp chọn", () => {
    const { container } = render(<TongRiengFourier ham="vuong" N={1} />);
    fireEvent.change(screen.getByRole("combobox", { name: /hàm/i }), {
      target: { value: "rang-cua" },
    });
    expect(readout(container)).toMatch(/b₁ = 2\b/);
  });
});
