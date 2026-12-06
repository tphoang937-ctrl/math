// @vitest-environment jsdom
/** Test cho minh hoạ chương 7: Phương pháp luỹ thừa tìm trị riêng trội (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import LuyThua2D from '../../../src/components/tuong-tac/giai-tich-so/LuyThua2D';

afterEach(() => cleanup());
const hang = (c: Element) => c.querySelectorAll('tbody tr[data-hang]');
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;

describe('LuyThua2D', () => {
  it('hiển thị k + 1 hàng và thương Rayleigh hội tụ dần về λ₁ = 5', () => {
    const { container } = render(<LuyThua2D preset="khong-doi-xung" buoc={6} />);
    expect(hang(container)).toHaveLength(7);
    const lam = Number(q(container, 'lambda-uoc-luong').replace(',', '.').replace('−', '-'));
    expect(Math.abs(lam - 5)).toBeLessThan(0.05);
  });

  it('nút Bước tiếp và Làm lại hoạt động', () => {
    const { container } = render(<LuyThua2D preset="khong-doi-xung" buoc={2} />);
    expect(hang(container)).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(hang(container)).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: /làm lại/i }));
    expect(hang(container)).toHaveLength(1);
  });

  it('trị riêng trội âm (−6) vẫn ước lượng đúng dấu', () => {
    const { container } = render(<LuyThua2D preset="tri-rieng-am" buoc={8} />);
    const lam = Number(q(container, 'lambda-uoc-luong').replace(',', '.').replace('−', '-'));
    expect(Math.abs(lam - -6)).toBeLessThan(0.1);
  });
});
