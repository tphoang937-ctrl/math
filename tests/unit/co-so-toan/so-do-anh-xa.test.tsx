// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import SoDoAnhXa from '../../../src/components/tuong-tac/co-so-toan/SoDoAnhXa';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const bam = (ten: string) => fireEvent.click(screen.getByRole('button', { name: ten }));

describe('SoDoAnhXa – ánh xạ hợp', () => {
  const props = { X: ['1', '2', '3'], Y: ['a', 'b'], Z: ['p', 'q', 'r'], f: [0, 1, 0], g: [2, 0] };

  it('bảng giá trị g ∘ f và phân loại ba ánh xạ', () => {
    const { container } = render(<SoDoAnhXa che_do="hop" {...props} />);
    const r = readout(container);
    expect(r).toContain('(g ∘ f)(1) = g(a) = r');
    expect(r).toContain('(g ∘ f)(2) = g(b) = p');
    expect(r).toContain('f: toàn ánh, không đơn ánh');
    expect(r).toContain('g: đơn ánh, không toàn ánh');
    expect(r).toContain('g ∘ f: không đơn ánh, không toàn ánh');
    expect(container.querySelectorAll('.cst-mt-f')).toHaveLength(3);
    expect(container.querySelectorAll('.cst-mt-g')).toHaveLength(2);
  });

  it('bấm phần tử của X rồi của Y để đổi ảnh qua f; của Y rồi của Z để đổi g', () => {
    const { container } = render(<SoDoAnhXa che_do="hop" {...props} />);
    bam('Phần tử 2 của X');
    bam('Phần tử a của Y');
    expect(readout(container)).toContain('(g ∘ f)(2) = g(a) = r');
    bam('Phần tử b của Y');
    bam('Phần tử q của Z');
    bam('Phần tử 3 của X');
    bam('Phần tử b của Y');
    expect(readout(container)).toContain('(g ∘ f)(3) = g(b) = q');
  });

  it('chọn một phần tử của X thì đường đi x → f(x) → g(f(x)) sáng lên', () => {
    const { container } = render(<SoDoAnhXa che_do="hop" {...props} />);
    bam('Phần tử 2 của X');
    expect(container.querySelectorAll('.cst-mt.cst-sang')).toHaveLength(2);
    expect(readout(container)).toContain('Đường đi: 2 → b → p');
  });

  it('nhận xét định lí khi g ∘ f đơn ánh', () => {
    const { container } = render(<SoDoAnhXa che_do="hop" X={['1', '2']} Y={['a', 'b', 'c']} Z={['p', 'q']} f={[0, 1]} g={[0, 1, 1]} />);
    expect(readout(container)).toContain('g ∘ f đơn ánh ⇒ f đơn ánh');
    expect(readout(container)).toContain('chiều "⇒ g đơn ánh" không có trong định lí');
  });
});

describe('SoDoAnhXa – ánh xạ ngược', () => {
  it('song ánh: đảo chiều được ánh xạ ngược', () => {
    const { container } = render(<SoDoAnhXa che_do="nguoc" X={['1', '2', '3']} Y={['a', 'b', 'c']} f={[1, 2, 0]} />);
    expect(readout(container)).toContain('f là song ánh');
    bam('Đảo chiều mũi tên');
    const r = readout(container);
    expect(r).toContain('f⁻¹: Y → X');
    expect(r).toContain('f⁻¹(a) = 3');
    expect(r).toContain('f⁻¹(b) = 1');
    expect(container.querySelectorAll('.cst-mt.cst-nguoc')).toHaveLength(3);
  });

  it('không song ánh: đảo chiều không ra ánh xạ, chỉ ra lí do', () => {
    const { container } = render(<SoDoAnhXa che_do="nguoc" X={['1', '2', '3']} Y={['a', 'b', 'c']} f={[0, 0, 1]} />);
    expect(readout(container)).toContain('không đơn ánh, không toàn ánh');
    bam('Đảo chiều mũi tên');
    const r = readout(container);
    expect(r).toContain('không phải ánh xạ');
    expect(r).toContain('từ a đi ra 2 mũi tên (tới 1 và 2)');
    expect(r).toContain('c không có mũi tên nào đi ra');
  });

  it('sửa mũi tên thành song ánh thì ánh xạ ngược xuất hiện', () => {
    const { container } = render(<SoDoAnhXa che_do="nguoc" X={['1', '2', '3']} Y={['a', 'b', 'c']} f={[0, 0, 1]} />);
    bam('Đảo chiều mũi tên');
    bam('Phần tử 2 của X');
    bam('Phần tử c của Y');
    expect(readout(container)).toContain('f⁻¹(c) = 2');
  });
});
