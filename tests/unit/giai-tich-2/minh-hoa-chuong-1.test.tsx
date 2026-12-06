// @vitest-environment jsdom
/** Test cho minh hoạ chương 1 của Giải tích 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TapMoDong from '../../../src/components/tuong-tac/giai-tich-2/TapMoDong';
import MatCong from '../../../src/components/tuong-tac/giai-tich-2/MatCong';
import GioiHanTheoDuong from '../../../src/components/tuong-tac/giai-tich-2/GioiHanTheoDuong';

afterEach(() => cleanup());

const readout = (c: HTMLElement) => c.querySelector('.tt-readout')?.textContent ?? '';

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('TapMoDong', () => {
  it('gốc toạ độ với hình tròn bỏ tâm: không thuộc tập nhưng là điểm biên', () => {
    const { container } = render(<TapMoDong preset="tron-bo-tam" diem={[0, 0]} />);
    expect(readout(container)).toMatch(/không thuộc tập và là điểm biên/);
  });
  it('điểm (1; 0) của hình tròn mở: quả cầu bán kính 0,5 nằm trọn, bán kính 1,5 thì không', () => {
    const { container } = render(<TapMoDong preset="tron-mo" diem={[1, 0]} />);
    expect(readout(container)).toMatch(/thuộc tập và là điểm trong/);
    setSlider(/bán kính/i, 0.5);
    expect(readout(container)).toMatch(/B\(P, 0,5\) nằm trọn trong tập/);
    setSlider(/bán kính/i, 1.5);
    expect(readout(container)).toMatch(/B\(P, 1,5\) chứa điểm không thuộc tập/);
  });
  it('hiện tính chất của tập khi bật công tắc', () => {
    render(<TapMoDong preset="chu-nhat-nua-mo" diem={[0, 0]} />);
    fireEvent.click(screen.getByLabelText('Hiện tính chất của tập'));
    expect(screen.getByText(/không mở, không đóng/)).toBeTruthy();
  });
});

describe('MatCong', () => {
  it('vẽ mặt và bản đồ đường mức của biểu thức cho trước', () => {
    const { container } = render(<MatCong bieu_thuc="x^2 + y^2" x={[-2, 2]} y={[-2, 2]} />);
    expect(screen.getByRole('img', { name: /mặt z = /i })).toBeTruthy();
    expect(screen.getByRole('img', { name: /bản đồ đường mức/i })).toBeTruthy();
    expect(container.querySelectorAll('polygon.mc-manh').length).toBeGreaterThan(100);
  });
  it('kéo mức c: báo lát cắt có hay không', () => {
    render(<MatCong bieu_thuc="x^2 + y^2" x={[-2, 2]} y={[-2, 2]} />);
    setSlider(/mức c/i, 1);
    expect(screen.getByText(/đường mức f\(x, y\) = 1/)).toBeTruthy();
    expect(screen.queryByText(/không có điểm nào/i)).toBeNull();
  });
  it('đổi mặt mẫu bằng ô chọn', () => {
    render(<MatCong preset="yen-ngua" />);
    expect(screen.getByRole('img', { name: /^mặt z = x\^2 - y\^2/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Mặt'), { target: { value: 'parabol' } });
    expect(screen.getByRole('img', { name: /^mặt z = x\^2 \+ y\^2/ })).toBeTruthy();
  });
});

describe('GioiHanTheoDuong', () => {
  it('2xy/(x² + y²): dọc y = 0·x được 0, dọc y = x được 1, kết luận không tồn tại', () => {
    const { container } = render(<GioiHanTheoDuong preset="2xy" />);
    setSlider(/^k/, 0);
    fireEvent.click(screen.getByRole('button', { name: /ghi lại/i }));
    setSlider(/^k/, 1);
    fireEvent.click(screen.getByRole('button', { name: /ghi lại/i }));
    expect(readout(container)).toMatch(/giới hạn không tồn tại/i);
  });
  it('xy²/(x² + y⁴): hai đường thẳng khác nhau đều cho 0, chưa kết luận được', () => {
    render(<GioiHanTheoDuong preset="xy2" />);
    setSlider(/^k/, 1);
    fireEvent.click(screen.getByRole('button', { name: /ghi lại/i }));
    setSlider(/^k/, -2);
    fireEvent.click(screen.getByRole('button', { name: /ghi lại/i }));
    expect(screen.getByText(/chưa đủ để kết luận/i)).toBeTruthy();
  });
});
