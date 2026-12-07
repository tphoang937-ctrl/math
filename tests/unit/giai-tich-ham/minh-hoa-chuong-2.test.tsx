// @vitest-environment jsdom
/** Test minh hoạ chương 2 Giải tích hàm (viết trước mã). */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import AnhHinhCauMaTran from "../../../src/components/tuong-tac/giai-tich-ham/AnhHinhCauMaTran";

afterEach(() => cleanup());
const readout = (c: Element) =>
  c.querySelector(".tt-readout")?.textContent ?? "";

describe("AnhHinhCauMaTran", () => {
  it("đọc chuẩn toán tử theo p đang chọn", () => {
    const { container } = render(
      <AnhHinhCauMaTran
        matran={[
          [1, 2],
          [3, 4],
        ]}
      />,
    );
    expect(readout(container)).toMatch(/‖A‖₂ = 5,465/);
    fireEvent.change(screen.getByRole("combobox", { name: /chuẩn/i }), {
      target: { value: "1" },
    });
    expect(readout(container)).toMatch(/‖A‖₁ = 6/);
    fireEvent.change(screen.getByRole("combobox", { name: /chuẩn/i }), {
      target: { value: "inf" },
    });
    expect(readout(container)).toMatch(/‖A‖∞ = 7/);
  });
  it("tỉ số khuếch đại tại x = (1; 0) theo chuẩn 2 là √10", () => {
    const { container } = render(
      <AnhHinhCauMaTran
        matran={[
          [1, 2],
          [3, 4],
        ]}
      />,
    );
    fireEvent.input(screen.getByRole("slider", { name: /góc/i }), {
      target: { value: "0" },
    });
    expect(readout(container)).toMatch(/‖Ax‖ \/ ‖x‖ = 3,162/);
  });
  it("báo số điều kiện và ma trận suy biến", () => {
    const { container } = render(
      <AnhHinhCauMaTran
        matran={[
          [1, 2],
          [2, 4],
        ]}
      />,
    );
    expect(readout(container)).toMatch(/suy biến/);
  });
  it("A = 0: ảnh là một điểm, không phải đoạn thẳng", () => {
    const { container } = render(
      <AnhHinhCauMaTran
        matran={[
          [0, 0],
          [0, 0],
        ]}
      />,
    );
    expect(readout(container)).toMatch(/A = 0/);
    expect(readout(container)).toMatch(/một điểm/);
    expect(readout(container)).not.toMatch(/đoạn thẳng/);
  });
});
