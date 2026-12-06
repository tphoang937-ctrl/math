// @vitest-environment jsdom
/** Thành phần chương Tương quan và hồi quy: HoiQuyKeoDiem, BangSPSS (correlations, regression). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/preact';
import HoiQuyKeoDiem from '../../../src/components/tuong-tac/thong-ke/HoiQuyKeoDiem';
import BangSPSS from '../../../src/components/tuong-tac/thong-ke/BangSPSS';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const x = [1, 2, 3, 4, 5, 6, 7, 8];
const y = [52, 55, 61, 60, 68, 70, 75, 79];

describe('HoiQuyKeoDiem', () => {
  it('đường bình phương nhỏ nhất, r, R², SSE', () => {
    const { container } = render(<HoiQuyKeoDiem x={x} y={y} nhan_x="Giờ học" nhan_y="Điểm" />);
    const t = readout(container);
    expect(t).toContain('ŷ = 47,643 + 3,857x');
    expect(t).toContain('r = 0,988');
    expect(t).toContain('R² = 0,976');
    expect(t).toContain('SSE = 15,143');
    expect(screen.getAllByRole('slider', { name: /^Điểm \d/ })).toHaveLength(8);
  });
  it('kéo một điểm (bàn phím) thì đường hồi quy đổi', () => {
    const { container } = render(<HoiQuyKeoDiem x={x} y={y} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /^Điểm 8/ }), { key: 'ArrowDown', shiftKey: true });
    expect(readout(container)).not.toContain('ŷ = 47,643 + 3,857x');
  });
  it('tự kẻ đường: SSE của đường tự kẻ không nhỏ hơn SSE nhỏ nhất', () => {
    const { container } = render(<HoiQuyKeoDiem x={x} y={y} />);
    fireEvent.click(screen.getByLabelText('Tự kẻ đường thẳng'));
    fireEvent.input(screen.getByRole('slider', { name: /^Hệ số góc/ }), { target: { value: '3' } });
    fireEvent.input(screen.getByRole('slider', { name: /^Hệ số chặn/ }), { target: { value: '50' } });
    expect(readout(container)).toContain('SSE của đường tự kẻ = 64');
    expect(readout(container)).toContain('SSE = 15,143');
  });
  it('dự báo tại x₀: khoảng tin cậy và khoảng dự báo', () => {
    const { container } = render(<HoiQuyKeoDiem x={x} y={y} x0={6.5} />);
    const t = readout(container);
    expect(t).toContain('ŷ(6,5) = 72,71');
    expect(t).toContain('[70,89; 74,54]');
    expect(t).toContain('[68,42; 77,01]');
  });
});

describe('BangSPSS hồi quy', () => {
  it('regression: bấm hệ số góc thì hiện công thức b₁', () => {
    const { container } = render(<BangSPSS mau="regression" so_lieu={{ ten_x: 'Giờ học', ten_y: 'Điểm', x, y }} />);
    expect(container.textContent).toContain('Model Summary');
    expect(container.textContent).toContain('247.585');
    fireEvent.click(screen.getByRole('button', { name: '3.857' }));
    expect(container.querySelector('.tk-giai-thich')?.textContent).toContain('Hệ số góc');
  });
  it('correlations', () => {
    const { container } = render(<BangSPSS mau="correlations" so_lieu={{ ten_x: 'Giờ học', ten_y: 'Điểm', x, y }} />);
    expect(container.textContent).toContain('.988**');
  });
});
