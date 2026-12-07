// @vitest-environment jsdom
/** Test cho minh hoạ chương Không gian metric (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import HinhCauMetric from '../../../src/components/tuong-tac/giai-tich-thuc/HinhCauMetric';
import AnhXaCo from '../../../src/components/tuong-tac/giai-tich-thuc/AnhXaCo';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('HinhCauMetric', () => {
  it('điểm mặc định (0,6; 0,6): ba khoảng cách tới tâm và kết luận theo d₂', () => {
    render(<HinhCauMetric />);
    expect(screen.getByText(/d₁ = 1,2/)).toBeTruthy();
    expect(screen.getByText(/d∞ = 0,6/)).toBeTruthy();
    expect(screen.getByText(/nằm trong hình cầu đơn vị/)).toBeTruthy();
  });
  it('đổi sang metric d₁: điểm (0,6; 0,6) nằm ngoài hình cầu đơn vị', () => {
    render(<HinhCauMetric />);
    fireEvent.change(screen.getByLabelText('Metric'), { target: { value: '1' } });
    expect(screen.getByText(/nằm ngoài hình cầu đơn vị/)).toBeTruthy();
  });
  it('metric d∞: hình cầu là hình vuông, điểm vẫn ở trong', () => {
    render(<HinhCauMetric />);
    fireEvent.change(screen.getByLabelText('Metric'), { target: { value: 'inf' } });
    expect(screen.getByText(/hình cầu đơn vị là hình vuông/)).toBeTruthy();
    expect(screen.getByText(/nằm trong hình cầu đơn vị/)).toBeTruthy();
  });
});

describe('AnhXaCo', () => {
  it('hiện điểm bất động và sai số thật không vượt đánh giá tiên nghiệm', () => {
    render(<AnhXaCo />);
    expect(screen.getByText(/x\* ≈/)).toBeTruthy();
    expect(screen.getByText(/≤ đánh giá/)).toBeTruthy();
  });
  it('q = 1 không còn là ánh xạ co: báo không áp dụng được nguyên lý', () => {
    render(<AnhXaCo />);
    setSlider(/hệ số co/i, 1);
    expect(screen.getByText(/không phải ánh xạ co/)).toBeTruthy();
  });
  it('q = 1, θ = 0: T là phép tịnh tiến, không có điểm bất động, dãy lặp chạy ra xa (không quay vòng)', () => {
    render(<AnhXaCo />);
    setSlider(/hệ số co/i, 1);
    setSlider(/góc quay/i, 0);
    expect(screen.getByText(/phép tịnh tiến/)).toBeTruthy();
    expect(screen.queryByText(/chạy vòng quanh/)).toBeNull();
  });
  it('q = 1, θ ≠ 0: T là phép quay quanh một điểm, dãy lặp quay vòng, khoảng cách hai quỹ đạo không đổi', () => {
    render(<AnhXaCo />);
    setSlider(/hệ số co/i, 1);
    expect(screen.getByText(/phép quay/)).toBeTruthy();
    expect(screen.getByText(/chạy vòng quanh/)).toBeTruthy();
  });
});
