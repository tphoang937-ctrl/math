// @vitest-environment jsdom
/** Test cho minh hoạ chương 1–2 của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import SupInfTrenTrucSo from '../../../src/components/tuong-tac/giai-tich-1/SupInfTrenTrucSo';
import HamNguoc from '../../../src/components/tuong-tac/giai-tich-1/HamNguoc';
import DonDieuBiChan from '../../../src/components/tuong-tac/giai-tich-1/DonDieuBiChan';
import MangNhen from '../../../src/components/tuong-tac/giai-tich-1/MangNhen';
import { chiSoDuoi } from '../../../src/components/tuong-tac/giai-tich-1/lib/hien-thi';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('chiSoDuoi', () => {
  it('đổi số sang chỉ số dưới Unicode', () => {
    expect(chiSoDuoi(6)).toBe('₆');
    expect(chiSoDuoi(120)).toBe('₁₂₀');
  });
});

describe('SupInfTrenTrucSo', () => {
  it('M = 0,9 không phải chặn trên của 2ⁿ/(2ⁿ + 5): a₆ vượt M', () => {
    render(<SupInfTrenTrucSo preset="mu-2" />);
    setSlider(/chặn trên thử/i, 0.9);
    expect(screen.getByText(/không phải chặn trên/)).toBeTruthy();
    expect(screen.getByText(/a₆/)).toBeTruthy();
  });
  it('M = 1 là chặn trên, và với ε = 0,01 có a₉ > M − ε', () => {
    render(<SupInfTrenTrucSo preset="mu-2" />);
    setSlider(/chặn trên thử/i, 1);
    setSlider(/^ε/, 0.01);
    expect(screen.getByText(/là một chặn trên/)).toBeTruthy();
    expect(screen.getByText(/a₉/)).toBeTruthy();
  });
  it('M = 1,05: không có số hạng nào trong (M − ε, M], nên M chưa phải sup', () => {
    render(<SupInfTrenTrucSo preset="mu-2" />);
    setSlider(/chặn trên thử/i, 1.05);
    setSlider(/^ε/, 0.01);
    expect(screen.getByText(/chưa phải cận trên đúng/)).toBeTruthy();
  });
  it('hiện đáp án sup, inf, max, min', () => {
    render(<SupInfTrenTrucSo preset="dan-dau-cong" />);
    fireEvent.click(screen.getByLabelText('Hiện sup, inf, max, min'));
    expect(screen.getByText(/max A = 3\/2/)).toBeTruthy();
    expect(screen.getByText(/min A: không có/)).toBeTruthy();
  });
});

describe('HamNguoc', () => {
  it('sin trên miền đầy đủ không đơn ánh; thu hẹp thì có arcsin', () => {
    render(<HamNguoc preset="sin" />);
    expect(screen.getByText(/không đơn ánh/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Thu hẹp miền xác định'));
    expect(screen.getByText(/đơn ánh, có hàm ngược/)).toBeTruthy();
  });
});

describe('DonDieuBiChan', () => {
  it('nhận ra dãy tăng ngặt và dãy không đơn điệu', () => {
    render(<DonDieuBiChan preset="mu-2" />);
    expect(screen.getByText(/tăng ngặt/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Dãy'), { target: { value: 'dan-dau-1-n' } });
    expect(screen.getByText(/không đơn điệu/)).toBeTruthy();
  });
});

describe('MangNhen', () => {
  it('xₙ₊₁ = xₙ/2 + 1 từ x₀ = 4: x₃ = 2,25', () => {
    render(<MangNhen preset="tuyen-tinh" />);
    setSlider(/số bước/i, 3);
    expect(screen.getByText(/x₃ = 2,25/)).toBeTruthy();
  });
});
