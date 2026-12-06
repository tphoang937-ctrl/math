// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import LuoiDescartes from '../../../src/components/tuong-tac/co-so-toan/LuoiDescartes';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('LuoiDescartes – tích', () => {
  it('lưới m × n ô, chọn tập con hai phía thì A′ × B′ sáng thành hình chữ nhật con', () => {
    const { container } = render(<LuoiDescartes A={['a', 'b', 'c']} B={['1', '2', '3', '4']} />);
    expect(container.querySelectorAll('.cst-o-cap')).toHaveLength(12);
    expect(readout(container)).toContain('|A × B| = 3 · 4 = 12');
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.click(screen.getByRole('button', { name: 'c' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(container.querySelectorAll('.cst-o-cap.cst-dung')).toHaveLength(2);
    expect(readout(container)).toContain('|A′ × B′| = 2 · 1 = 2');
    expect(readout(container)).toContain('(a, 2)');
    expect(readout(container)).toContain('(c, 2)');
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(container.querySelectorAll('.cst-o-cap.cst-dung')).toHaveLength(0);
    expect(readout(container)).toContain('A′ × B′ = ∅');
  });
});

describe('LuoiDescartes – tập con', () => {
  it('bảng 2^n xâu nhị phân, tích chọn phần tử thì dòng tương ứng sáng', () => {
    const { container } = render(<LuoiDescartes che_do="tap-con" X={['a', 'b', 'c']} />);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(8);
    expect(readout(container)).toContain('|P(X)| = 2^3 = 8');
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.click(screen.getByRole('button', { name: 'c' }));
    const sang = container.querySelector('tbody tr.cst-chon')!;
    expect(sang.textContent).toContain('101');
    expect(sang.textContent).toContain('{a, c}');
  });
  it('bấm một dòng của bảng thì chọn đúng tập con đó', () => {
    const { container } = render(<LuoiDescartes che_do="tap-con" X={['1', '3', '5']} />);
    fireEvent.click(screen.getByRole('button', { name: '011' }));
    expect(container.querySelector('tbody tr.cst-chon')!.textContent).toContain('{3, 5}');
    expect(screen.getByRole('button', { name: '3' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: '1' }).getAttribute('aria-pressed')).toBe('false');
  });
});
