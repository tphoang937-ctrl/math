// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import BaoDongQuanHe from "../../../src/components/tuong-tac/cau-truc-roi-rac/BaoDongQuanHe";
import HasseThuTu from "../../../src/components/tuong-tac/cau-truc-roi-rac/HasseThuTu";

afterEach(() => cleanup());

const ketQua = () => screen.getByTestId("ket-qua-qh").textContent!;
const chonPhep = (v: string) =>
  fireEvent.change(screen.getByLabelText("Phép toán"), {
    target: { value: v },
  });

describe("BaoDongQuanHe", () => {
  it("quan hệ ngược và hợp thành R ∘ R", () => {
    render(
      <BaoDongQuanHe
        n={3}
        cap={[
          [1, 2],
          [2, 3],
        ]}
        phep="nguoc"
      />,
    );
    expect(ketQua()).toMatch(/\{\(2, 1\), \(3, 2\)\}/);
    chonPhep("hop");
    expect(ketQua()).toMatch(/\{\(1, 3\)\}/);
  });

  it("bấm ô của R để thêm cặp, kết quả cập nhật", () => {
    render(
      <BaoDongQuanHe
        n={3}
        cap={[
          [1, 2],
          [2, 3],
        ]}
        phep="hop"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "cặp (3, 1)" }));
    // R = {(1,2),(2,3),(3,1)} ⇒ R ∘ R = {(1,3),(2,1),(3,2)}
    expect(ketQua()).toMatch(/\{\(1, 3\), \(2, 1\), \(3, 2\)\}/);
  });

  it("Warshall từng bước: bước k = 2 thêm (1, 3) vì 1 → 2 → 3", () => {
    render(
      <BaoDongQuanHe
        n={4}
        cap={[
          [1, 2],
          [2, 3],
          [4, 4],
        ]}
        phep="bac-cau"
      />,
    );
    fireEvent.input(screen.getByRole("slider"), { target: { value: "2" } });
    expect(screen.getByTestId("buoc-warshall").textContent).toMatch(/\(1, 3\)/);
    expect(screen.getByTestId("buoc-warshall").textContent).toMatch(
      /1 → 2 → 3/,
    );
    fireEvent.input(screen.getByRole("slider"), { target: { value: "4" } });
    expect(ketQua()).toMatch(/\{\(1, 2\), \(1, 3\), \(2, 3\), \(4, 4\)\}/);
  });

  it("bao đóng tương đương: liệt kê các lớp", () => {
    render(
      <BaoDongQuanHe
        n={5}
        cap={[
          [1, 2],
          [2, 3],
          [5, 4],
        ]}
        phep="tuong-duong"
      />,
    );
    expect(screen.getByTestId("lop-qh").textContent).toMatch(
      /\{1, 2, 3\}.*\{4, 5\}/,
    );
  });
});

describe("HasseThuTu", () => {
  it("quan hệ chia hết trên {4, 6, 8, 12}: phần tử đặc biệt và sup, inf trong ℕ*", () => {
    const { container } = render(
      <HasseThuTu thu_tu="chia-het" phan_tu="4, 6, 8, 12" />,
    );
    const t = screen.getByTestId("hasse-ket-qua").textContent!;
    expect(t).toMatch(/không có phần tử lớn nhất/);
    expect(t).toMatch(/không có phần tử nhỏ nhất/);
    expect(t).toMatch(/tối đại: 8, 12/);
    expect(t).toMatch(/tối tiểu: 4, 6/);
    expect(t).toMatch(/sup A = 24/);
    expect(t).toMatch(/inf A = 2/);
    expect(container.querySelectorAll("[data-nut]")).toHaveLength(4);
    expect(container.querySelectorAll("[data-canh]")).toHaveLength(3);
  });

  it("đổi quan hệ và tập: (a ≤ c và b | d)", () => {
    render(<HasseThuTu thu_tu="chia-het" phan_tu="2" />);
    fireEvent.change(screen.getByLabelText("Quan hệ"), {
      target: { value: "le-chia" },
    });
    fireEvent.input(screen.getByLabelText(/Tập A/), {
      target: { value: "(2, 3), (4, 6), (7, 9), (10, 12)" },
    });
    const t = screen.getByTestId("hasse-ket-qua").textContent!;
    expect(t).toMatch(/nhỏ nhất: \(2, 3\)/);
    expect(t).toMatch(/sup A = \(10, 36\)/);
    expect(t).toMatch(/không thuộc A/);
  });

  it("chỉ ra cặp không so sánh được, hoặc báo A là xích", () => {
    render(<HasseThuTu thu_tu="tu-dien" phan_tu="(2, 1), (1, 9), (2, 0)" />);
    expect(screen.getByTestId("hasse-ket-qua").textContent).toMatch(/xích/);
  });

  it("báo lỗi khi nhập sai", () => {
    render(<HasseThuTu thu_tu="chia-het" phan_tu="4, x" />);
    expect(document.querySelector(".tt-loi-diu")!.textContent).toMatch(/số nguyên dương/);
  });
});
