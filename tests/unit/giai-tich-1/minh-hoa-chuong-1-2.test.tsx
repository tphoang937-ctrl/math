// @vitest-environment jsdom
/** Test cho minh hoạ chương 1–2 của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import SupInfTrenTrucSo from '../../../src/components/tuong-tac/giai-tich-1/SupInfTrenTrucSo';
import HamNguoc, { soGiaoDiem } from '../../../src/components/tuong-tac/giai-tich-1/HamNguoc';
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
  it('M = 0,99 không phải chặn trên của n/(n + 1), dù 60 số hạng đã vẽ đều nhỏ hơn: a₁₀₀ vượt M', () => {
    render(<SupInfTrenTrucSo preset="n-chia-n1" />);
    setSlider(/chặn trên thử/i, 0.99);
    expect(screen.getByText(/không phải chặn trên/)).toBeTruthy();
    expect(screen.getByText(/a₁₀₀/)).toBeTruthy();
  });
  it('M = 1 = sup của n/(n + 1), ε = 0,005: số hạng vượt M − ε là a₂₀₀ (ngoài phần đã vẽ)', () => {
    render(<SupInfTrenTrucSo preset="n-chia-n1" />);
    setSlider(/chặn trên thử/i, 1);
    setSlider(/^ε/, 0.005);
    expect(screen.getByText(/là một chặn trên/)).toBeTruthy();
    expect(screen.getByText(/a₂₀₀/)).toBeTruthy();
    expect(screen.queryByText(/chưa phải cận trên đúng/)).toBeNull();
  });
  it('chế độ inf: m = −1 = inf của (−1)ⁿ + 1/n, ε = 0,005 có a₂₀₁ < m + ε; ghi chú nói về inf', () => {
    render(<SupInfTrenTrucSo preset="dan-dau-cong" />);
    fireEvent.change(screen.getByLabelText('Kiểm tra'), { target: { value: 'duoi' } });
    setSlider(/chặn dưới thử/i, -1);
    setSlider(/^ε/, 0.005);
    expect(screen.getByText(/là một chặn dưới/)).toBeTruthy();
    expect(screen.getByText(/a₂₀₁/)).toBeTruthy();
    expect(screen.getByText(/là inf A khi/)).toBeTruthy();
    expect(screen.queryByText(/là sup A khi/)).toBeNull();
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

describe('soGiaoDiem', () => {
  it('đếm đúng giao điểm của đường ngang với sin', () => {
    expect(soGiaoDiem(Math.sin, 0.5, -2 * Math.PI, 2 * Math.PI)).toBe(4);
  });
  it('không đếm điểm gián đoạn (tiệm cận đứng của tan) là giao điểm', () => {
    const e = 0.005;
    expect(soGiaoDiem(Math.tan, 0.5, -1.5 * Math.PI + e, 1.5 * Math.PI - e)).toBe(3);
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
