// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import KhongGianSinh3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KhongGianSinh3D';
import KhongGianNghiem3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KhongGianNghiem3D';
import Khung3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/chung/Khung3D';

afterEach(() => cleanup());

const hang = (c: Element) => c.querySelector('[data-hang]')?.getAttribute('data-hang');

describe('Khung3D', () => {
  it('vẽ ba trục, các vectơ và mặt phẳng; phím mũi tên xoay khung', () => {
    let goc: [number, number] = [0, 0];
    const { container } = render(
      <Khung3D
        quay={0.5}
        nghieng={0.4}
        onXoay={(q, n) => (goc = [q, n])}
        nhan="Khung thử"
        vecto={[{ to: [1, 2, 3], tone: 'chinh', nhan: 'v' }]}
        matPhang={[{ coSo: [[1, 0, 0], [0, 1, 0]], tone: 'phu' }]}
      />,
    );
    expect(container.querySelectorAll('[data-truc]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-vecto]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-mat-phang]')).toHaveLength(1);
    expect(container.textContent).toContain('v');
    fireEvent.keyDown(screen.getByRole('img', { name: 'Khung thử' }), { key: 'ArrowRight' });
    expect(goc[0]).toBeGreaterThan(0.5);
  });
});

describe('KhongGianSinh3D', () => {
  it('ba vectơ độc lập sinh ra cả ℝ³', () => {
    const { container } = render(<KhongGianSinh3D he={[[1, 0, 0], [0, 1, 0], [1, 1, 2]]} />);
    expect(hang(container)).toBe('3');
    expect(container.textContent).toMatch(/cả ℝ³/);
    expect(container.textContent).toMatch(/độc lập tuyến tính/);
  });
  it('ba vectơ đồng phẳng: span là mặt phẳng, hệ phụ thuộc và có quan hệ cụ thể', () => {
    const { container } = render(<KhongGianSinh3D he={[[1, 0, 1], [0, 1, 1], [1, 1, 2]]} />);
    expect(hang(container)).toBe('2');
    expect(container.textContent).toMatch(/mặt phẳng qua gốc/);
    expect(container.textContent).toMatch(/phụ thuộc tuyến tính/);
    expect(container.querySelector('[data-quan-he]')?.getAttribute('data-quan-he')).toBe('-1,-1,1');
    expect(container.querySelectorAll('[data-mat-phang]')).toHaveLength(1);
  });
  it('quan hệ phụ thuộc được quy về hệ số nguyên', () => {
    const { container } = render(<KhongGianSinh3D he={[[2, 0, 1], [0, 2, 1], [1, 1, 1]]} />);
    expect(container.querySelector('[data-quan-he]')?.getAttribute('data-quan-he')).toBe('-1,-1,2');
  });
  it('hai vectơ cùng phương: span là đường thẳng', () => {
    const { container } = render(<KhongGianSinh3D he={[[1, 2, 3], [-2, -4, -6]]} />);
    expect(hang(container)).toBe('1');
    expect(container.textContent).toMatch(/đường thẳng qua gốc/);
  });
  it('sửa toạ độ thì hạng cập nhật', () => {
    const { container } = render(<KhongGianSinh3D he={[[1, 0, 1], [0, 1, 1], [1, 1, 2]]} />);
    fireEvent.input(screen.getByLabelText('v₃, toạ độ z'), { target: { value: '5' } });
    expect(hang(container)).toBe('3');
  });
});

describe('KhongGianNghiem3D', () => {
  it('một phương trình: không gian nghiệm là mặt phẳng, số chiều 3 − 1 = 2', () => {
    const { container } = render(<KhongGianNghiem3D A={[[1, -2, 1]]} />);
    expect(hang(container)).toBe('1');
    expect(container.querySelector('[data-so-chieu]')?.getAttribute('data-so-chieu')).toBe('2');
    expect(container.textContent).toMatch(/mặt phẳng qua gốc/);
  });
  it('hai phương trình độc lập: giao hai mặt phẳng là đường thẳng', () => {
    const { container } = render(<KhongGianNghiem3D A={[[1, 1, 1], [1, -1, 0]]} />);
    expect(container.querySelector('[data-so-chieu]')?.getAttribute('data-so-chieu')).toBe('1');
    expect(container.textContent).toMatch(/đường thẳng qua gốc/);
  });
  it('ba phương trình độc lập: chỉ có nghiệm tầm thường', () => {
    const { container } = render(<KhongGianNghiem3D A={[[1, 0, 0], [0, 1, 0], [0, 0, 1]]} />);
    expect(container.querySelector('[data-so-chieu]')?.getAttribute('data-so-chieu')).toBe('0');
    expect(container.textContent).toMatch(/chỉ có nghiệm tầm thường/);
  });
  it('phương trình thứ ba là tổ hợp của hai phương trình đầu: vẫn là đường thẳng', () => {
    const { container } = render(<KhongGianNghiem3D A={[[1, 1, 1], [1, -1, 0], [2, 0, 1]]} />);
    expect(hang(container)).toBe('2');
    expect(container.querySelector('[data-so-chieu]')?.getAttribute('data-so-chieu')).toBe('1');
  });
});
