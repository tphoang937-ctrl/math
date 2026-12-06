// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import DinhThucDienTich, { chieuLenDuong } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/DinhThucDienTich';
import KhaiTrienLaplace from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KhaiTrienLaplace';
import DinhThucTamGiac from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/DinhThucTamGiac';

afterEach(() => cleanup());

const docDet = (c: HTMLElement) => c.querySelector('[data-det]')?.getAttribute('data-det');

describe('chieuLenDuong', () => {
  it('chiếu vuông góc một điểm lên đường thẳng qua gốc g, phương d', () => {
    expect(chieuLenDuong([3, 5], [0, 1], [1, 0])).toEqual([3, 1]);
    const [x, y] = chieuLenDuong([2, 0], [0, 0], [1, 1]);
    expect(x).toBeCloseTo(1);
    expect(y).toBeCloseTo(1);
  });
});

describe('DinhThucDienTich', () => {
  it('hiện det = ad − bc với số cụ thể và hướng dương', () => {
    const { container } = render(<DinhThucDienTich u={[2, 0]} v={[1, 3]} />);
    expect(container.textContent).toContain('2·3 − 0·1 = 6');
    expect(docDet(container)).toBe('6');
    expect(container.textContent).toMatch(/ngược chiều kim đồng hồ/);
  });
  it('đổi chỗ hai cột thì định thức đổi dấu', () => {
    const { container } = render(<DinhThucDienTich u={[2, 0]} v={[1, 3]} />);
    fireEvent.click(screen.getByRole('button', { name: /Đổi chỗ u và v/ }));
    expect(docDet(container)).toBe('-6');
    expect(container.textContent).toMatch(/cùng chiều kim đồng hồ/);
  });
  it('hai cột cùng phương thì định thức bằng 0', () => {
    const { container } = render(<DinhThucDienTich u={[1, 2]} v={[2, 4]} />);
    expect(docDet(container)).toBe('0');
    expect(container.textContent).toMatch(/cùng phương/);
  });
  it('chế độ trượt: kéo v song song với u, định thức giữ nguyên', () => {
    const { container } = render(<DinhThucDienTich u={[2, 0]} v={[1, 3]} />);
    fireEvent.click(screen.getByLabelText(/Chỉ trượt v song song với u/));
    const v = screen.getByRole('slider', { name: /Đầu vectơ v/ });
    fireEvent.keyDown(v, { key: 'ArrowRight' });
    fireEvent.keyDown(v, { key: 'ArrowUp' });
    expect(docDet(container)).toBe('6');
    expect(container.textContent).toMatch(/v = v₀ \+ t·u/);
  });
  it('nhân cột u với k thì định thức nhân k', () => {
    const { container } = render(<DinhThucDienTich u={[2, 0]} v={[1, 3]} />);
    fireEvent.click(screen.getByRole('button', { name: /Nhân u với 2/ }));
    expect(docDet(container)).toBe('12');
  });
});

const D1 = [
  [2, -1, 3, 2],
  [-2, 3, -2, 1],
  [2, -1, -2, 4],
  [4, -3, -2, -1],
];

describe('KhaiTrienLaplace', () => {
  it('mặc định khai triển theo dòng có nhiều số 0 nhất', () => {
    const { container } = render(
      <KhaiTrienLaplace
        maTran={[
          [1, 0, 2],
          [3, 0, 4],
          [5, 6, 0],
        ]}
      />,
    );
    expect((screen.getByLabelText(/Khai triển theo/) as HTMLSelectElement).value).toBe('cot-1');
    expect(container.querySelectorAll('[data-to="dong"]').length).toBe(3);
    // det = −6 · (1·4 − 2·3) = 12
    expect(docDet(container)).toBe('12');
  });
  it('đổi dòng khai triển: số hạng khác nhưng tổng không đổi', () => {
    const { container } = render(<KhaiTrienLaplace maTran={D1} />);
    fireEvent.change(screen.getByLabelText(/Khai triển theo/), { target: { value: 'hang-2' } });
    expect(screen.getAllByRole('button', { name: /^Số hạng/ }).length).toBe(4);
    expect(docDet(container)).toBe('130');
  });
  it('bấm một số hạng thì gạch hàng và cột của nó, hiện định thức con', () => {
    const { container } = render(<KhaiTrienLaplace maTran={D1} />);
    fireEvent.change(screen.getByLabelText(/Khai triển theo/), { target: { value: 'hang-0' } });
    fireEvent.click(screen.getByRole('button', { name: /Số hạng hàng 1, cột 2/ }));
    // hàng 1 và cột 2 bị gạch: 4 + 4 − 1 = 7 ô
    expect(container.querySelectorAll('[data-to="xoa"]').length).toBe(7);
    expect(container.textContent).toContain('M₁₂');
  });
});

describe('DinhThucTamGiac', () => {
  const B = [
    [0, 2, 1],
    [1, 1, 1],
    [2, 0, 3],
  ];
  it('bước đổi chỗ hàng ghi rõ định thức đổi dấu', () => {
    const { container } = render(<DinhThucTamGiac maTran={B} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bước tiếp' }));
    expect(container.textContent).toMatch(/đổi dấu/);
  });
  it('tới cuối: det = dấu · tích đường chéo', () => {
    const { container } = render(<DinhThucTamGiac maTran={B} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tới cuối' }));
    expect(container.textContent).toMatch(/tích các phần tử trên đường chéo/);
    // det B = 0·(3−0) − 2·(3−2) + 1·(0−2) = −4
    expect(docDet(container)).toBe('-4');
  });
});
