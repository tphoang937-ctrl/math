// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TrucSoKhoang from '../../../src/components/tuong-tac/co-so-toan/TrucSoKhoang';

afterEach(() => cleanup());
const ketQua = (c: Element) => c.querySelector('[data-ket-qua]')!.getAttribute('data-ket-qua');

describe('TrucSoKhoang', () => {
  it('giải hai bất phương trình, vẽ ba hàng trên trục số và tính phép toán đã chọn', () => {
    const { container } = render(<TrucSoKhoang a="|x| <= 3" b="x^2 - 7*x < 0" phep="hieu" />);
    expect(container.querySelectorAll('[data-hang]')).toHaveLength(3);
    expect(container.querySelector('[data-hang="A"]')!.getAttribute('data-tap')).toBe('[−3, 3]');
    expect(container.querySelector('[data-hang="B"]')!.getAttribute('data-tap')).toBe('(0, 7)');
    expect(ketQua(container)).toBe('[−3, 0]');
    // đầu mút: −3, 3 đóng (A); 0, 7 mở (B); kết quả [−3, 0] đóng cả hai
    expect(container.querySelectorAll('[data-hang="A"] .cst-mut.cst-dong')).toHaveLength(2);
    expect(container.querySelectorAll('[data-hang="B"] .cst-mut.cst-mo')).toHaveLength(2);
    expect(container.querySelectorAll('[data-hang="kq"] .cst-mut.cst-dong')).toHaveLength(2);
  });

  it('đổi phép toán bằng nút', () => {
    const { container } = render(<TrucSoKhoang a="|x| <= 3" b="x^2 - 7*x < 0" />);
    fireEvent.click(screen.getByRole('button', { name: 'A ∪ B' }));
    expect(ketQua(container)).toBe('[−3, 7)');
    fireEvent.click(screen.getByRole('button', { name: 'A ∩ B' }));
    expect(ketQua(container)).toBe('(0, 3]');
    fireEvent.click(screen.getByRole('button', { name: 'B \\ A' }));
    expect(ketQua(container)).toBe('(3, 7)');
    fireEvent.click(screen.getByRole('button', { name: 'Phần bù của A' }));
    expect(ketQua(container)).toBe('(−∞, −3) ∪ (3, +∞)');
    expect(screen.getByRole('button', { name: 'Phần bù của A' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('nhập lại tập, nhận cả khoảng, báo lỗi khi không đọc được', () => {
    const { container } = render(<TrucSoKhoang a="|x| <= 3" b="x^2 - 7*x < 0" phep="giao" />);
    fireEvent.input(screen.getByLabelText('Tập A'), { target: { value: '[1, 10)' } });
    expect(ketQua(container)).toBe('[1, 7)');
    fireEvent.input(screen.getByLabelText('Tập B'), { target: { value: 'x^3 > 0' } });
    expect(container.querySelector('[role="alert"]')!.textContent).toMatch(/bậc/);
  });

  it('ví dụ gợi ý nạp cả hai tập', () => {
    const { container } = render(<TrucSoKhoang a="x > 0" b="x < 1" phep="hop" vi_du={[{ a: 'x^2 - 1 < 0', b: 'x^2 - 2*x <= 0' }]} />);
    fireEvent.click(screen.getByRole('button', { name: /x\^2 - 1 < 0/ }));
    expect(ketQua(container)).toBe('(−1, 2]');
  });
});
