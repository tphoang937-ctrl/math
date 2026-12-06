// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import TimVectoRieng from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/TimVectoRieng';
import LuyThuaMaTran from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/LuyThuaMaTran';
import CheoHoa3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/CheoHoa3D';

afterEach(() => cleanup());

const attr = (c: Element, a: string) => c.querySelector(`[${a}]`)?.getAttribute(a);

describe('TimVectoRieng', () => {
  it('ban đầu v chưa là vectơ riêng; bấm nút thì Av = λv', () => {
    const { container } = render(<TimVectoRieng A={[[2, 1], [1, 2]]} />);
    expect(attr(container, 'data-tri-rieng')).toBe('3;1');
    expect(attr(container, 'data-song-song')).toBe('0');
    fireEvent.click(screen.getByRole('button', { name: /vectơ riêng ứng với λ = 3/ }));
    expect(attr(container, 'data-song-song')).toBe('1');
    expect(container.textContent).toMatch(/Av = 3·v/);
  });
  it('phép quay không có trị riêng thực', () => {
    const { container } = render(<TimVectoRieng A={[[0, -1], [1, 0]]} />);
    expect(attr(container, 'data-tri-rieng')).toBe('');
    expect(container.textContent).toMatch(/không có trị riêng thực/);
  });
  it('đổi ma trận mẫu bằng ô chọn', () => {
    const { container } = render(<TimVectoRieng />);
    fireEvent.change(screen.getByLabelText(/Ma trận mẫu/), { target: { value: 'truot' } });
    expect(attr(container, 'data-tri-rieng')).toBe('1');
    expect(container.textContent).toMatch(/chỉ một phương riêng/);
  });
  it('sửa phần tử của A', () => {
    const { container } = render(<TimVectoRieng A={[[2, 0], [0, 3]]} />);
    expect(attr(container, 'data-tri-rieng')).toBe('3;2');
    fireEvent.input(screen.getByLabelText('A, hàng 2, cột 2'), { target: { value: '-1' } });
    expect(attr(container, 'data-tri-rieng')).toBe('2;-1');
  });
});

describe('LuyThuaMaTran', () => {
  it('phân tích x₀ theo hai vectơ riêng và tính Aᵏx₀', () => {
    const { container } = render(<LuyThuaMaTran mau="markov" />);
    // A = [[0,8; 0,3], [0,2; 0,7]], x₀ = (1; 0): Ax₀ = (0,8; 0,2)
    expect(attr(container, 'data-xk')).toBe('1,0');
    fireEvent.input(screen.getByRole('slider', { name: /Số lần nhân k/ }), { target: { value: '1' } });
    expect(attr(container, 'data-xk')).toBe('0.8,0.2');
    expect(container.textContent).toMatch(/λ₁ = 1/);
    expect(container.textContent).toMatch(/λ₂ = 0,5/);
  });
  it('k lớn: hướng của Aᵏx₀ tiến về vectơ riêng trội', () => {
    const { container } = render(<LuyThuaMaTran mau="markov" />);
    fireEvent.input(screen.getByRole('slider', { name: /Số lần nhân k/ }), { target: { value: '10' } });
    const [x, y] = attr(container, 'data-xk')!.split(',').map(Number);
    expect(x! / y!).toBeCloseTo(1.5, 2);
  });
});

describe('CheoHoa3D', () => {
  it('ba trị riêng phân biệt: chéo hoá được, P⁻¹AP = D', () => {
    const { container } = render(<CheoHoa3D A={[[2, 0, 0], [0, 3, 4], [0, 4, -3]]} />);
    expect(attr(container, 'data-cheo-hoa')).toBe('co');
    expect(attr(container, 'data-tri-rieng')).toBe('-5:1:1;2:1:1;5:1:1');
  });
  it('trị riêng bội 2 có không gian riêng 2 chiều: chéo hoá được', () => {
    const { container } = render(<CheoHoa3D A={[[4, 0, 1], [2, 3, 2], [1, 0, 4]]} />);
    expect(attr(container, 'data-cheo-hoa')).toBe('co');
    expect(attr(container, 'data-tri-rieng')).toBe('3:2:2;5:1:1');
    expect(container.querySelector('[data-mat-phang]')).not.toBeNull();
  });
  it('bội hình học nhỏ hơn bội đại số: không chéo hoá được', () => {
    const { container } = render(<CheoHoa3D A={[[2, 1, 0], [0, 2, 0], [0, 0, 3]]} />);
    expect(attr(container, 'data-cheo-hoa')).toBe('khong');
    expect(container.textContent).toMatch(/bội hình học 1 < bội đại số 2/);
  });
  it('đa thức đặc trưng có nghiệm không thực: báo chưa đủ trị riêng', () => {
    const { container } = render(<CheoHoa3D A={[[0, -1, 0], [1, 0, 0], [0, 0, 1]]} />);
    expect(attr(container, 'data-cheo-hoa')).toBe('thieu-nghiem');
  });
  it('nạp ma trận mẫu', () => {
    const { container } = render(<CheoHoa3D A={[[2, 0, 0], [0, 3, 4], [0, 4, -3]]} />);
    fireEvent.change(screen.getByLabelText(/Ma trận mẫu/), { target: { value: 'khong-cheo-duoc' } });
    expect(attr(container, 'data-cheo-hoa')).toBe('khong');
  });
});
