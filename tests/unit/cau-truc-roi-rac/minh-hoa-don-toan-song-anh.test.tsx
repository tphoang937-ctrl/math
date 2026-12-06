// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import DemAnhXa from '../../../src/components/tuong-tac/cau-truc-roi-rac/DemAnhXa';

afterEach(() => cleanup());

const hang = () => screen.getAllByTestId('hang-anh-xa');

describe('DemAnhXa', () => {
  it('liệt kê đủ n^m ánh xạ và đếm đúng từng loại', () => {
    render(<DemAnhXa m={2} n={3} />);
    expect(hang()).toHaveLength(9);
    expect(screen.getByTestId('dem-tong').textContent).toMatch(/9/);
    expect(screen.getByTestId('dem-don').textContent).toMatch(/6/);
    expect(screen.getByTestId('dem-toan').textContent).toMatch(/\b0\b/);
    expect(screen.getByTestId('dem-song').textContent).toMatch(/\b0\b/);
  });

  it('lọc chỉ hiện đơn ánh / toàn ánh', () => {
    render(<DemAnhXa m={3} n={2} />);
    fireEvent.change(screen.getByLabelText('Hiện'), { target: { value: 'toan' } });
    expect(hang()).toHaveLength(6);
    for (const h of hang()) expect(h.getAttribute('data-toan')).toBe('true');
    fireEvent.change(screen.getByLabelText('Hiện'), { target: { value: 'don' } });
    expect(screen.queryAllByTestId('hang-anh-xa')).toHaveLength(0);
    expect(screen.getByTestId('khong-co').textContent).toMatch(/không có/i);
  });

  it('đổi m, n thì danh sách và số đếm đổi theo; công thức bù trừ hiện từng số hạng', () => {
    render(<DemAnhXa m={2} n={2} />);
    fireEvent.input(screen.getByLabelText(/m = \|X\|/), { target: { value: '4' } });
    fireEvent.input(screen.getByLabelText(/n = \|Y\|/), { target: { value: '3' } });
    expect(screen.getByTestId('dem-tong').textContent).toMatch(/81/);
    expect(screen.getByTestId('dem-toan').textContent).toMatch(/36/);
    expect(screen.getByTestId('cong-thuc-toan-anh').textContent).toMatch(/81 − 48 \+ 3 − 0 = 36/);
  });

  it('bấm một ánh xạ thì hiện bảng giá trị và lý do không đơn ánh / không toàn ánh', () => {
    render(<DemAnhXa m={3} n={3} />);
    // thứ tự từ điển: hàng thứ 2 là f = (a, a, b)
    fireEvent.click(hang()[1]!);
    const t = screen.getByTestId('anh-xa-chon').textContent!;
    expect(t).toMatch(/f\(1\) = a, f\(2\) = a, f\(3\) = b/);
    expect(t).toMatch(/1 và 2 cùng ảnh a/);
    expect(t).toMatch(/c không có tạo ảnh/);
  });

  it('giới hạn m, n trong 1 … 4', () => {
    render(<DemAnhXa m={9} n={0} />);
    expect(hang()).toHaveLength(1); // m = 4, n = 1: một ánh xạ hằng
  });
});
