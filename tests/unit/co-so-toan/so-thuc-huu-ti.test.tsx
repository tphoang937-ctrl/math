// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import SoThucHuuTi from '../../../src/components/tuong-tac/co-so-toan/SoThucHuuTi';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('SoThucHuuTi – lỗ hổng của Q', () => {
  it('bảng xấp xỉ thập phân của √2 theo số chữ số k', () => {
    const { container } = render(<SoThucHuuTi che_do="lo-hong" />);
    const k = container.querySelector('input[type=range]')!;
    fireEvent.input(k, { target: { value: '5' } });
    const bang = container.querySelector('.cst-bang')!;
    expect(bang.querySelectorAll('tbody tr')).toHaveLength(6); // k = 0..5
    expect(bang.textContent).toContain('1,41421');
    expect(bang.textContent).toContain('1,41422');
  });
  it('từ một chặn trên hữu tỉ luôn có chặn trên hữu tỉ nhỏ hơn', () => {
    const { container } = render(<SoThucHuuTi che_do="lo-hong" r="3/2" />);
    expect(readout(container)).toContain('chặn trên');
    fireEvent.click(screen.getByText('Bước tiếp'));
    fireEvent.click(screen.getByText('Bước tiếp'));
    fireEvent.click(screen.getByText('Bước tiếp'));
    const ds = container.querySelector('.cst-day-buoc')!.textContent ?? '';
    expect(ds).toContain('10/7');
    expect(ds).toContain('17/12');
    expect(ds).toContain('58/41');
    expect(container.querySelectorAll('.cst-day-buoc li')).toHaveLength(4);
  });
  it('từ một phần tử của S luôn có phần tử lớn hơn', () => {
    const { container } = render(<SoThucHuuTi che_do="lo-hong" />);
    fireEvent.input(screen.getByLabelText('Số hữu tỉ dương r'), { target: { value: '1' } });
    expect(readout(container)).toContain('phần tử của S');
    fireEvent.click(screen.getByText('Bước tiếp'));
    expect(container.querySelector('.cst-day-buoc')!.textContent).toContain('4/3');
  });
  it('báo lỗi khi nhập sai hoặc r ≤ 0', () => {
    const { container } = render(<SoThucHuuTi che_do="lo-hong" />);
    const o = screen.getByLabelText('Số hữu tỉ dương r');
    fireEvent.input(o, { target: { value: 'abc' } });
    expect(container.querySelector('[role=alert]')!.textContent).toContain('Không đọc được');
    fireEvent.input(o, { target: { value: '-2' } });
    expect(container.querySelector('[role=alert]')!.textContent).toContain('r > 0');
  });
});

describe('SoThucHuuTi – Q trù mật', () => {
  it('dựng m/n trong (a, b) theo Archimedes', () => {
    const { container } = render(<SoThucHuuTi che_do="tru-mat" a={0.3} b={0.35} />);
    const r = readout(container);
    expect(r).toContain('n = 21');
    expect(r).toContain('m = 7');
    expect(container.querySelectorAll('.cst-mn')).toHaveLength(1);
  });
  it('thu hẹp khoảng thì n tăng', () => {
    const { container } = render(<SoThucHuuTi che_do="tru-mat" a={0.3} b={0.35} />);
    const [, rong] = container.querySelectorAll('input[type=range]');
    fireEvent.input(rong, { target: { value: String(Math.log10(0.01)) } });
    expect(readout(container)).toContain('n = 101');
  });
});
