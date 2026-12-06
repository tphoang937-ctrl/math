// @vitest-environment jsdom
/** Test cho minh hoạ chương Độ đo (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import SinhSigmaDaiSo from '../../../src/components/tuong-tac/giai-tich-thuc/SinhSigmaDaiSo';
import TapCantor from '../../../src/components/tuong-tac/giai-tich-thuc/TapCantor';
import PhuHuuTi from '../../../src/components/tuong-tac/giai-tich-thuc/PhuHuuTi';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('SinhSigmaDaiSo', () => {
  it('mặc định F = {{a, b}} trên {a, b, c, d}: σ(F) có 4 tập', () => {
    render(<SinhSigmaDaiSo />);
    expect(screen.getByText(/σ\(F\) có 4 tập/)).toBeTruthy();
  });
  it('tập B = {b, c} không đo được theo σ({a, b})', () => {
    render(<SinhSigmaDaiSo />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'b' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'c' }));
    expect(screen.getByText(/B = \{b, c\} không thuộc σ\(F\)/)).toBeTruthy();
  });
  it('B = {c, d} đo được', () => {
    render(<SinhSigmaDaiSo />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'c' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'd' }));
    expect(screen.getByText(/B = \{c, d\} thuộc σ\(F\)/)).toBeTruthy();
  });
});

describe('TapCantor', () => {
  it('bước 3: 8 đoạn, tổng độ dài 8/27', () => {
    render(<TapCantor />);
    setSlider(/bước/i, 3);
    expect(screen.getByText(/8 đoạn/)).toBeTruthy();
    expect(screen.getByText(/0,2963/)).toBeTruthy();
  });
});

describe('PhuHuuTi', () => {
  it('tổng độ dài các khoảng phủ không vượt ε', () => {
    render(<PhuHuuTi />);
    setSlider(/ε/, 0.2);
    expect(screen.getByText(/≤ ε = 0,2/)).toBeTruthy();
  });
});
