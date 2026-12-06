// @vitest-environment jsdom
/** Test cho minh hoạ chương Tích phân Lebesgue (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import XapXiDonGian from '../../../src/components/tuong-tac/giai-tich-thuc/XapXiDonGian';
import RiemannLebesgue from '../../../src/components/tuong-tac/giai-tich-thuc/RiemannLebesgue';
import GioiHanTichPhan from '../../../src/components/tuong-tac/giai-tich-thuc/GioiHanTichPhan';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('XapXiDonGian', () => {
  it('n = 3: bước chia trục tung 1/8, sai số không vượt 0,125', () => {
    render(<XapXiDonGian />);
    setSlider(/^n/, 3);
    expect(screen.getByText(/bước 1\/8/)).toBeTruthy();
    expect(screen.getByText(/≤ 0,125/)).toBeTruthy();
  });
});

describe('RiemannLebesgue', () => {
  it('chế độ Lebesgue: báo tổng theo trục tung và giá trị đúng 1/3', () => {
    render(<RiemannLebesgue />);
    fireEvent.change(screen.getByLabelText('Cách chia'), { target: { value: 'lebesgue' } });
    expect(screen.getByText(/chia trục tung/)).toBeTruthy();
    expect(screen.getByText(/0,3333/)).toBeTruthy();
  });
});

describe('GioiHanTichPhan', () => {
  it('bướu nhọn: tích phân luôn bằng 1 nhưng tích phân của giới hạn bằng 0', () => {
    render(<GioiHanTichPhan />);
    expect(screen.getByText(/∫fₙ = 1/)).toBeTruthy();
    expect(screen.getByText(/không đổi chỗ được/)).toBeTruthy();
  });
  it('xⁿ: đổi chỗ được', () => {
    render(<GioiHanTichPhan />);
    fireEvent.change(screen.getByLabelText('Dãy hàm'), { target: { value: 'x-mu-n' } });
    expect(screen.getByText(/đổi chỗ được/)).toBeTruthy();
  });
});
