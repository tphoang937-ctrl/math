// @vitest-environment jsdom
/** Test các minh hoạ chương Biến ngẫu nhiên rời rạc (src/components/tuong-tac/xac-suat). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BangPhanPhoi from '../../../src/components/tuong-tac/xac-suat/BangPhanPhoi';
import DiemCanBang from '../../../src/components/tuong-tac/xac-suat/DiemCanBang';
import PoissonXapXi from '../../../src/components/tuong-tac/xac-suat/PoissonXapXi';
import SieuBoiHinhHoc from '../../../src/components/tuong-tac/xac-suat/SieuBoiHinhHoc';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const sliders = () => screen.getAllByRole('slider') as HTMLInputElement[];

describe('BangPhanPhoi', () => {
  it('ba xạ thủ: bảng phân phối và F(t) bậc thang', () => {
    const { container } = render(<BangPhanPhoi />);
    expect(readout(container)).toContain('0,006');
    expect(readout(container)).toContain('0,504');
    const t = sliders().at(-1)!;
    fireEvent.input(t, { target: { value: '1.5' } });
    expect(readout(container)).toContain('F(1,5) = 0,098');
  });
  it('đổi xác suất trúng của xạ thủ thì bảng đổi theo', () => {
    const { container } = render(<BangPhanPhoi />);
    fireEvent.input(sliders()[0], { target: { value: '0.5' } });
    // P(X = 3) = 0,5 · 0,8 · 0,7
    expect(readout(container)).toContain('0,28');
  });
  it('ví dụ tổng hai con xúc xắc', () => {
    const { container } = render(<BangPhanPhoi mau="tong-xuc-xac" />);
    expect(readout(container)).toContain('0,1667');
    expect(readout(container)).toContain('Mốt: 7');
  });
});

describe('DiemCanBang', () => {
  it('hai dự án đầu tư (số liệu một câu Thực chiến)', () => {
    const { container } = render(<DiemCanBang mau="du-an-x" />);
    expect(readout(container)).toContain('E(X) = 120');
    // lãi tính bằng nghìn đồng trên một triệu đồng vốn, không phải triệu đồng
    expect(container.textContent).not.toContain('triệu đồng)');
    expect(readout(container)).toContain('120 nghìn');
    expect(readout(container)).toContain('D(X) = 41600');
    fireEvent.change(screen.getByLabelText('Phân phối'), { target: { value: 'du-an-y' } });
    expect(readout(container)).toContain('E(X) = 100');
    expect(readout(container)).toContain('D(X) = 72000');
  });
  it('tự chỉnh trọng số: kỳ vọng dịch về phía khối lượng lớn', () => {
    const { container } = render(<DiemCanBang />);
    expect(readout(container)).toContain('E(X) = 2,5');
    fireEvent.input(sliders()[5], { target: { value: '20' } });
    expect(readout(container)).not.toContain('E(X) = 2,5');
    const e = Number(/E\(X\) = ([\d,]+)/.exec(readout(container))![1].replace(',', '.'));
    expect(e).toBeGreaterThan(3.5);
  });
});

describe('PoissonXapXi', () => {
  it('khoảng cách giữa B(n, λ/n) và Poisson(λ) giảm khi n tăng', () => {
    const { container, unmount } = render(<PoissonXapXi lambda={3} n={10} />);
    expect(readout(container)).toContain('0,0864');
    unmount();
    const r = render(<PoissonXapXi lambda={3} n={100} />);
    expect(readout(r.container)).toContain('0,0076');
    expect(readout(r.container)).toContain('p = λ/n = 0,03');
  });
});

describe('SieuBoiHinhHoc', () => {
  it('siêu bội so với nhị thức: hệ số hiệu chỉnh (N − n)/(N − 1)', () => {
    const { container } = render(<SieuBoiHinhHoc N={50} K={20} n={10} />);
    expect(readout(container)).toContain('E(X) = 4');
    expect(readout(container)).toContain('1,9592');
    expect(readout(container)).toContain('2,4');
    expect(readout(container)).toContain('0,0546');
  });
  it('hình học: tính không nhớ P(X > m + k | X > m) = P(X > k)', () => {
    const { container } = render(<SieuBoiHinhHoc che_do="hinh-hoc" p={0.2} m={3} k={2} />);
    expect(readout(container)).toContain('0,64');
    fireEvent.change(screen.getByLabelText('Phân phối'), { target: { value: 'sieu-boi' } });
    expect(readout(container)).toContain('(N − n)/(N − 1)');
  });
});
