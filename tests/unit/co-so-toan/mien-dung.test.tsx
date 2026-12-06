// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import MienDung from '../../../src/components/tuong-tac/co-so-toan/MienDung';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('MienDung – một biến', () => {
  it('tô miền đúng, đánh giá ∀ kèm phản ví dụ và ∃ kèm nhân chứng', () => {
    const { container } = render(<MienDung menh_de="binh-phuong-nho" tu={-5} den={5} luong_tu="forall" />);
    expect(container.querySelectorAll('.cst-diem')).toHaveLength(11);
    expect(container.querySelectorAll('.cst-diem.cst-dung')).toHaveLength(5);
    expect(readout(container)).toContain('SAI');
    expect(readout(container)).toContain('phản ví dụ x = −5');
    fireEvent.change(screen.getByLabelText('Lượng từ'), { target: { value: 'exists' } });
    expect(readout(container)).toContain('ĐÚNG');
    expect(readout(container)).toContain('x = −2');
  });
  it('phủ định đổi lượng từ, phủ định hàm mệnh đề và đảo giá trị chân lí', () => {
    const { container } = render(<MienDung menh_de="binh-phuong-nho" tu={-5} den={5} luong_tu="forall" />);
    fireEvent.click(screen.getByLabelText('Lấy phủ định'));
    expect(container.querySelectorAll('.cst-diem.cst-dung')).toHaveLength(6);
    expect(readout(container)).toContain('ĐÚNG');
    expect(readout(container)).toContain('x = −5');
  });
  it('hàm mệnh đề tự nhập', () => {
    const { container } = render(<MienDung menh_de="tu-nhap" bieu_thuc="mod(x, 4) == 1" tu={0} den={12} />);
    expect(container.querySelectorAll('.cst-diem.cst-dung')).toHaveLength(3);
    fireEvent.input(screen.getByLabelText('P(x) ='), { target: { value: 'x +' } });
    expect(container.querySelector('.cst-loi')).not.toBeNull();
  });
});

describe('MienDung – hai biến', () => {
  it('thứ tự lượng từ quyết định giá trị chân lí', () => {
    const { container } = render(<MienDung che_do="hai-bien" menh_de="tong-bang-0" tu={-3} den={3} />);
    expect(container.querySelectorAll('.cst-o')).toHaveLength(49);
    expect(container.querySelectorAll('.cst-o.cst-dung')).toHaveLength(7);
    expect(readout(container)).toContain('ĐÚNG');
    fireEvent.click(screen.getByLabelText('Đổi thứ tự: lượng từ theo y đứng trước'));
    expect(readout(container)).toContain('SAI');
  });
});
