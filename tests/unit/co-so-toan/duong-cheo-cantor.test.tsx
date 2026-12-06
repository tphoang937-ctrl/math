// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import DuongCheoCantor from '../../../src/components/tuong-tac/co-so-toan/DuongCheoCantor';
import DemHuuTi from '../../../src/components/tuong-tac/co-so-toan/DemHuuTi';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const sau = () => fireEvent.click(screen.getByRole('button', { name: 'Bước sau' }));
const truoc = () => fireEvent.click(screen.getByRole('button', { name: 'Bước trước' }));
const soY = (c: Element) => c.querySelector('.cst-cantor-y')!.textContent ?? '';

const DS = ['5123', '3456', '7777', '1235'];

describe('DuongCheoCantor', () => {
  it('bảng n số, chưa dựng chữ số nào ở bước 0', () => {
    const { container } = render(<DuongCheoCantor danh_sach={DS} />);
    expect(container.querySelectorAll('.cst-cantor-hang')).toHaveLength(4);
    expect(container.querySelectorAll('.cst-cheo')).toHaveLength(4);
    expect(container.querySelectorAll('.cst-cheo.cst-dung')).toHaveLength(0);
    expect(soY(container)).toContain('0,????');
  });
  it('mỗi bước đổi một chữ số trên đường chéo và giải thích vì sao y ≠ xₙ', () => {
    const { container } = render(<DuongCheoCantor danh_sach={DS} />);
    sau();
    expect(soY(container)).toContain('0,4???');
    expect(readout(container)).toContain('Bước 1');
    expect(readout(container)).toContain('chữ số thứ 1 của x₁ là 5');
    expect(readout(container)).toContain('y ≠ x₁');
    sau();
    sau();
    expect(readout(container)).toContain('chữ số thứ 3 của x₃ là 7');
    expect(container.querySelectorAll('.cst-cheo.cst-dung')).toHaveLength(3);
    sau();
    expect(soY(container)).toContain('0,4554');
    expect(readout(container)).toContain('y khác mọi số trong danh sách');
    truoc();
    expect(soY(container)).toContain('0,455?');
  });
  it('chọn một hàng: chỉ ra chữ số mà y và số đó khác nhau', () => {
    const { container } = render(<DuongCheoCantor danh_sach={DS} />);
    for (let i = 0; i < 4; i++) sau();
    fireEvent.click(screen.getByRole('button', { name: 'So y với x₃' }));
    expect(readout(container)).toContain('y và x₃ khác nhau ở chữ số thứ 1');
    expect(container.querySelectorAll('.cst-khac')).toHaveLength(2);
  });
  it('danh sách ngẫu nhiên đổi được, mẫu số hữu tỉ dùng khai triển thập phân', () => {
    const { container } = render(<DuongCheoCantor n={5} />);
    expect(container.querySelectorAll('.cst-cantor-hang')).toHaveLength(5);
    const truocDoi = container.querySelector('.cst-cantor-hang')!.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Danh sách khác' }));
    expect(container.querySelector('.cst-cantor-hang')!.textContent).not.toBe(truocDoi);
    fireEvent.change(screen.getByLabelText('Danh sách'), { target: { value: 'huu-ti' } });
    expect(container.querySelector('.cst-cantor-hang')!.textContent).toContain('1/2');
    expect(container.querySelector('.cst-cantor-hang')!.textContent).toContain('500');
  });
});

describe('DemHuuTi', () => {
  it('lưới p/q, đi từng bước theo zigzag và bỏ qua phân số chưa tối giản', () => {
    const { container } = render(<DemHuuTi N={5} />);
    expect(container.querySelectorAll('.cst-o-pq')).toHaveLength(25);
    for (let i = 0; i < 5; i++) sau();
    expect(container.querySelectorAll('.cst-o-pq.cst-dung')).toHaveLength(4);
    expect(container.querySelectorAll('.cst-o-pq.cst-bo')).toHaveLength(1);
    expect(readout(container)).toContain('2/2');
    expect(readout(container)).toContain('bỏ qua');
    expect(readout(container)).toContain('1, 1/2, 2, 3');
    sau();
    expect(readout(container)).toContain('1, 1/2, 2, 3, 1/3');
  });
});
