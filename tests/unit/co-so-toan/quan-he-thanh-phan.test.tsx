// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import MaTranQuanHe from '../../../src/components/tuong-tac/co-so-toan/MaTranQuanHe';
import PhanHoach from '../../../src/components/tuong-tac/co-so-toan/PhanHoach';
import BieuDoHasse from '../../../src/components/tuong-tac/co-so-toan/BieuDoHasse';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const tinhChat = (c: Element, id: string) => c.querySelector(`[data-tinh-chat="${id}"]`)!;

describe('MaTranQuanHe', () => {
  it('quy tắc ≤ trên {1, 2, 3}: ma trận, đồ thị, bốn tính chất và phân loại', () => {
    const { container } = render(<MaTranQuanHe n={3} quy_tac="nho-hon-bang" />);
    expect(container.querySelectorAll('.cst-o-qh')).toHaveLength(9);
    expect(container.querySelectorAll('.cst-o-qh.cst-dung')).toHaveLength(6);
    expect(container.querySelectorAll('.cst-cung')).toHaveLength(6);
    expect(tinhChat(container, 'phanXa').getAttribute('data-ok')).toBe('true');
    expect(tinhChat(container, 'doiXung').getAttribute('data-ok')).toBe('false');
    expect(tinhChat(container, 'doiXung').textContent).toContain('1 R 2');
    expect(readout(container)).toContain('R là quan hệ thứ tự');
  });
  it('bấm ô để thêm, bớt cặp; tính chất cập nhật, ô vi phạm được đánh dấu', () => {
    const { container } = render(<MaTranQuanHe n={3} quy_tac="nho-hon-bang" />);
    fireEvent.click(screen.getByRole('button', { name: '(2, 1)' }));
    expect(tinhChat(container, 'phanXung').getAttribute('data-ok')).toBe('false');
    expect(container.querySelectorAll('.cst-o-qh.cst-vi-pham').length).toBeGreaterThan(0);
    expect(readout(container)).not.toContain('R là quan hệ thứ tự');
  });
  it('đồng dư mod 2 là quan hệ tương đương; quy tắc tự nhập', () => {
    const { container } = render(<MaTranQuanHe n={4} quy_tac="dong-du" m={2} />);
    expect(readout(container)).toContain('R là quan hệ tương đương');
    fireEvent.change(screen.getByLabelText('Quy tắc'), { target: { value: 'tu-nhap' } });
    fireEvent.input(screen.getByLabelText('a R b khi'), { target: { value: 'a + b == 5' } });
    expect(container.querySelectorAll('.cst-o-qh.cst-dung')).toHaveLength(4);
    expect(tinhChat(container, 'doiXung').getAttribute('data-ok')).toBe('true');
  });
});

describe('PhanHoach', () => {
  it('đồng dư mod 3 trên {0, …, 11}: ba lớp, bấm phần tử để xem lớp', () => {
    const { container } = render(<PhanHoach quy_tac="dong-du" m={3} tu={0} den={11} />);
    expect(container.querySelectorAll('.cst-lop')).toHaveLength(3);
    expect(readout(container)).toContain('3 lớp');
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    expect(readout(container)).toContain('[4] = {1, 4, 7, 10}');
    expect(container.querySelectorAll('.cst-phan-tu.cst-chon')).toHaveLength(4);
  });
  it('đổi m thì số lớp đổi theo', () => {
    const { container } = render(<PhanHoach quy_tac="dong-du" m={3} tu={0} den={11} />);
    fireEvent.input(screen.getByLabelText('m'), { target: { value: '4' } });
    expect(container.querySelectorAll('.cst-lop')).toHaveLength(4);
  });
  it('quy tắc không phải quan hệ tương đương thì báo tính chất vi phạm, không chia lớp', () => {
    const { container } = render(<PhanHoach quy_tac="hieu-nho" tu={0} den={5} />);
    expect(container.querySelectorAll('.cst-lop')).toHaveLength(0);
    expect(readout(container)).toContain('bắc cầu');
  });
});

describe('BieuDoHasse', () => {
  it('ước của 12: 6 đỉnh, 7 cạnh; chọn {2, 3} để thấy chặn trên, sup, inf', () => {
    const { container } = render(<BieuDoHasse tap="uoc" n={12} />);
    expect(container.querySelectorAll('.cst-dinh')).toHaveLength(6);
    expect(container.querySelectorAll('.cst-canh')).toHaveLength(7);
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    const r = readout(container);
    expect(r).toContain('Phần tử lớn nhất: không có');
    expect(r).toContain('Chặn trên: 6, 12');
    expect(r).toContain('Cận trên đúng: 6');
    expect(r).toContain('Cận dưới đúng: 1');
  });
  it('tập các tập con với bao hàm', () => {
    const { container } = render(<BieuDoHasse tap="tap-con" k={3} />);
    expect(container.querySelectorAll('.cst-dinh')).toHaveLength(8);
    expect(container.querySelectorAll('.cst-canh')).toHaveLength(12);
  });
  it('tập số tự nhập với quan hệ chia hết', () => {
    const { container } = render(<BieuDoHasse tap="tu-nhap" ds={[2, 3, 4, 6, 8, 9]} />);
    expect(container.querySelectorAll('.cst-dinh')).toHaveLength(6);
    expect(readout(container)).toContain('Phần tử tối đại của X: 6, 8, 9');
  });
});
