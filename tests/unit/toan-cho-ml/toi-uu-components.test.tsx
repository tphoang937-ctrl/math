// @vitest-environment jsdom
/**
 * Test cho các thành phần tương tác chương Tối ưu (Toán cho ML), viết trước mã (TDD):
 * - TapLoi: kiểm tra đoạn nối hai điểm nằm trong hay ra ngoài tập
 * - CatTuyenHamLoi: dây cung nằm trên đồ thị, tiếp tuyến nằm dưới đồ thị, phát hiện vi phạm
 * - QuyDaoGD: quỹ đạo trên đường mức, trạng thái hội tụ / dao động / phân kỳ, tốc độ học, SGD / Armijo / quán tính.
 */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TapLoi from '../../../src/components/tuong-tac/toan-cho-ml/TapLoi';
import CatTuyenHamLoi from '../../../src/components/tuong-tac/toan-cho-ml/CatTuyenHamLoi';
import QuyDaoGD from '../../../src/components/tuong-tac/toan-cho-ml/QuyDaoGD';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('TapLoi', () => {
  it('hình tròn mặc định hợp lệ; chuyển sang vành khăn hoặc chữ L báo đoạn nối ra ngoài tập', () => {
    const { container } = render(<TapLoi preset="dia-tron" />);
    expect(readout(container)).toMatch(/nằm trọn trong tập/i);

    fireEvent.change(screen.getByLabelText(/Tập hợp/i), { target: { value: 'vanh-khan' } });
    expect(readout(container)).toMatch(/ra ngoài tập/i);

    fireEvent.change(screen.getByLabelText(/Tập hợp/i), { target: { value: 'chu-l' } });
    expect(readout(container)).toMatch(/ra ngoài tập/i);
  });

  it('cập nhật toạ độ điểm (1−λ)x + λy khi kéo thanh λ', () => {
    const { container } = render(<TapLoi preset="dia-tron" />);
    setSlider(/λ/i, 0);
    const r0 = readout(container);
    setSlider(/λ/i, 1);
    const r1 = readout(container);
    expect(r0).not.toEqual(r1);
  });
});

describe('CatTuyenHamLoi', () => {
  it('hàm lồi parabol: dây cung nằm trên đồ thị và tiếp tuyến nằm dưới đồ thị', () => {
    const { container } = render(<CatTuyenHamLoi preset="parabol" />);
    expect(readout(container)).toMatch(/dây cung nằm trên đồ thị/i);
    expect(readout(container)).toMatch(/tiếp tuyến nằm dưới đồ thị/i);
  });

  it('hàm không lồi (x³ − 3x): phát hiện dây cung đi dưới đồ thị và đồ thị tụt dưới tiếp tuyến', () => {
    const { container } = render(<CatTuyenHamLoi preset="bac-ba" />);
    expect(readout(container)).toMatch(/vi phạm/i);
  });

  it('công tắc tiếp tuyến ẩn/hiện phần tiếp tuyến trong bảng số liệu', () => {
    const { container } = render(<CatTuyenHamLoi preset="parabol" />);
    expect(readout(container)).toMatch(/Tiếp tuyến tại x₀/i);
    fireEvent.click(screen.getByRole('checkbox', { name: /tiếp tuyến/i }));
    expect(readout(container)).not.toMatch(/Tiếp tuyến tại x₀/i);
  });
});

describe('QuyDaoGD', () => {
  it('bát nghiêng (L = 9, μ = 1, ngưỡng 2/L ≈ 0,222): η = 0,12 hội tụ, η = 0,26 phân kỳ', () => {
    const { container } = render(<QuyDaoGD preset="bat-nghieng" />);
    expect(readout(container)).toMatch(/κ = 9/);
    setSlider(/số bước/i, 150);
    setSlider(/tốc độ học/i, Math.log10(0.12));
    expect(readout(container)).toMatch(/Trạng thái:\s*hội tụ/i);

    setSlider(/tốc độ học/i, Math.log10(0.26));
    expect(readout(container)).toMatch(/Trạng thái:\s*phân kỳ/i);
  });

  it('bát nghiêng từ (1; −1) với η = 0,223 (vượt ngưỡng 2/9): dao động quanh đáy', () => {
    const { container } = render(<QuyDaoGD preset="bat-nghieng" diem={[1, -1]} />);
    setSlider(/số bước/i, 20);
    setSlider(/tốc độ học/i, Math.log10(0.223));
    expect(readout(container)).toMatch(/Trạng thái:\s*dao động/i);
  });

  it('hồi quy logistic: η > 2/L vẫn hội tụ, nên ghi chú nói rõ 2/L không phải ngưỡng phân kỳ cho hàm không bậc hai', () => {
    const { container } = render(<QuyDaoGD preset="hoi-quy-logistic" />);
    setSlider(/số bước/i, 150);
    setSlider(/tốc độ học/i, Math.log10(3.2));
    expect(readout(container)).toMatch(/Trạng thái:\s*hội tụ/i);
    expect(container.textContent).toMatch(/2\/L không phải ngưỡng phân kỳ/);
  });

  it('chuyển sang hồi quy logistic và thử các phương pháp Armijo / SGD lô nhỏ', () => {
    const { container } = render(<QuyDaoGD preset="hoi-quy-logistic" />);
    expect(readout(container)).toMatch(/L = 0,725/);
    fireEvent.change(screen.getByLabelText(/Phương pháp/i), { target: { value: 'armijo' } });
    setSlider(/số bước/i, 120);
    expect(readout(container)).toMatch(/Trạng thái:\s*hội tụ/i);

    fireEvent.change(screen.getByLabelText(/Phương pháp/i), { target: { value: 'sgd' } });
    expect(screen.getByRole('button', { name: /đổi mẫu lô/i })).toBeTruthy();
  });
});
