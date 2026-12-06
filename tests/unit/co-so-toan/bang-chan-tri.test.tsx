// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BangChanTri from '../../../src/components/tuong-tac/co-so-toan/BangChanTri';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('BangChanTri – một công thức', () => {
  it('sinh bảng chân lí và phân loại', () => {
    const { container } = render(<BangChanTri cong_thuc="p → q" />);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(readout(container)).toContain('thoả được');
    expect(readout(container)).toContain('3/4');
    fireEvent.input(screen.getByLabelText('Công thức'), { target: { value: 'p ∨ ¬p' } });
    expect(readout(container)).toContain('hằng đúng');
    fireEvent.input(screen.getByLabelText('Công thức'), { target: { value: 'p ∧ ¬p' } });
    expect(readout(container)).toContain('hằng sai');
  });
  it('dòng làm công thức sai được đánh dấu, cột trung gian bật/tắt được', () => {
    const { container } = render(<BangChanTri cong_thuc="(p → q) ∧ r" />);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(8);
    const cols = () => container.querySelectorAll('thead th').length;
    expect(cols()).toBe(3 + 2); // p q r | p⇒q | kết quả
    fireEvent.click(screen.getByLabelText('Hiện các cột trung gian'));
    expect(cols()).toBe(3 + 1);
    expect(container.querySelectorAll('tbody tr.cst-sai')).toHaveLength(5);
  });
  it('báo lỗi cú pháp thay vì vỡ trang', () => {
    const { container } = render(<BangChanTri cong_thuc="p ∧" />);
    expect(container.querySelector('.tt-loi-diu')!.textContent).toContain('thiếu một mệnh đề');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(0);
  });
  it('nút gợi ý đổi công thức', () => {
    const { container } = render(<BangChanTri cong_thuc="p" goi_y={['p → q', '(p → q) ∧ p → q']} />);
    fireEvent.click(screen.getByText('(p → q) ∧ p → q'));
    expect(readout(container)).toContain('hằng đúng');
  });
});

describe('BangChanTri – so sánh hai công thức', () => {
  it('tương đương: không dòng nào khác', () => {
    const { container } = render(<BangChanTri cong_thuc="p → q" so_sanh="¬p ∨ q" />);
    expect(readout(container)).toContain('tương đương');
    expect(container.querySelectorAll('tbody tr.cst-khac')).toHaveLength(0);
  });
  it('không tương đương: tô các dòng khác nhau', () => {
    const { container } = render(<BangChanTri cong_thuc="p → q" so_sanh="q → p" />);
    expect(container.querySelectorAll('tbody tr.cst-khac')).toHaveLength(2);
    expect(readout(container)).toContain('khác nhau ở 2 dòng');
    fireEvent.input(screen.getByLabelText('Công thức B'), { target: { value: '¬q → ¬p' } });
    expect(container.querySelectorAll('tbody tr.cst-khac')).toHaveLength(0);
  });
});
